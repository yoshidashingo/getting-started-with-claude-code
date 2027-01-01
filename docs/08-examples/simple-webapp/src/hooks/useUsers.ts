import { useRef, useState, useCallback, useMemo } from 'react';
import {
  User,
  CreateUserInput,
  UpdateUserInput,
  UserStats,
} from '../types/user';
import {
  generateId,
  filterUsers,
  loadUsersFromStorage,
  readStoredUsers,
  saveUsersToStorage,
  withUsersLock,
} from '../utils/storage';
import {
  validateCreateUserInput,
  validateUpdateUserInput,
  validateSearchQuery,
  hasValidationErrors,
} from '../utils/validation';

/**
 * useUsersフックの戻り値の型
 */
interface UseUsersReturn {
  // 状態
  /** 全ユーザーリスト */
  users: User[];
  /** フィルタリングされたユーザーリスト */
  filteredUsers: User[];
  /** 検索クエリ */
  searchQuery: string;
  /** エラーメッセージ */
  error: string | null;
  /** ユーザー統計情報 */
  stats: UserStats;

  // CRUD操作
  /** ユーザーを追加 */
  addUser: (
    input: CreateUserInput
  ) => Promise<{ success: boolean; errors?: string[] }>;
  /** ユーザーを更新 */
  updateUser: (
    id: string,
    input: UpdateUserInput
  ) => Promise<{ success: boolean; errors?: string[] }>;
  /** ユーザーを削除 */
  deleteUser: (id: string) => Promise<{ success: boolean; error?: string }>;

  // 検索・フィルタリング
  /** 検索クエリを設定 */
  setSearchQuery: (query: string) => void;
  /** 検索をクリア */
  clearSearch: () => void;

  // ユーティリティ
  /** IDでユーザーを取得 */
  getUserById: (id: string) => User | undefined;
  /** ユーザー数を取得 */
  getUserCount: () => number;
  /** 全データをクリア */
  clearAllUsers: () => Promise<void>;
}

/**
 * ユーザー管理のカスタムフック
 * @returns ユーザー管理のための状態と操作関数
 */
export const useUsers = (): UseUsersReturn => {
  // 配列とメタデータの二重書き込みを避け、保存が成功してから表示を更新する。
  const [initial] = useState(() => {
    const read = { failed: false, raw: null as string | null };
    const data = loadUsersFromStorage(
      () => {
        read.failed = true;
      },
      // 一覧と比較用の文字列は、同じ1回の読み込みから作る。
      (stored) => {
        read.raw = stored;
      }
    );
    return { data, ...read };
  });
  const loadError = initial.failed
    ? 'データを読み込めません。上書きを防ぐため保存を停止しました。'
    : null;
  const [users, setUsers] = useState(initial.data);
  // 同じレンダー内で次の操作が来ても、最後に保存した一覧から始める。
  const saved = useRef(users);
  const lastSeen = useRef(initial.raw);
  // 比較と保存の間にほかのタブが割り込まないよう、withUsersLockの中で呼ぶ。
  const persist = useCallback(
    (next: User[]) => {
      if (loadError) throw new Error(loadError);
      // 別タブの変更を古い一覧で上書きしない。
      if (readStoredUsers() !== lastSeen.current) {
        throw new Error(
          'ほかのタブでデータが変更されました。ページを再読み込みしてからやり直してください。'
        );
      }
      saveUsersToStorage(next);
      lastSeen.current = readStoredUsers();
      saved.current = next;
      setUsers(next);
    },
    [loadError]
  );

  // ローカル状態
  const [searchQuery, setSearchQueryState] = useState('');
  const [operationError, setOperationError] = useState<string | null>(null);

  // フィルタリングされたユーザーリスト
  const filteredUsers = useMemo(() => {
    return filterUsers(users, searchQuery);
  }, [users, searchQuery]);

  // ユーザー統計情報
  const stats = useMemo((): UserStats => {
    return {
      total: users.length,
      filtered: filteredUsers.length,
    };
  }, [users.length, filteredUsers.length]);

  // エラー状態
  const error = loadError ?? operationError;

  // ユーザーを追加
  const addUser = useCallback(
    async (
      input: CreateUserInput
    ): Promise<{ success: boolean; errors?: string[] }> => {
      try {
        setOperationError(null);

        return await withUsersLock(() => {
          const users = saved.current;

          // バリデーション
          const existingEmails = users.map((user) => user.email.toLowerCase());
          const validationErrors = validateCreateUserInput(
            input,
            existingEmails
          );

          if (hasValidationErrors(validationErrors)) {
            return {
              success: false,
              errors: validationErrors.map((err) => err.message),
            };
          }

          // 新しいユーザーを作成
          const newUser: User = {
            id: generateId(),
            name: input.name.trim(),
            email: input.email.trim().toLowerCase(),
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          // ユーザーリストを更新
          const updatedUsers = [...users, newUser];
          persist(updatedUsers);

          return { success: true };
        });
      } catch (cause) {
        const errorMessage = 'ユーザーの追加に失敗しました';
        // フォーム内に表示し、編集中の入力を一覧ごと破棄しない。
        const errors =
          cause instanceof Error
            ? [errorMessage, cause.message]
            : [errorMessage];
        return { success: false, errors };
      }
    },
    [persist]
  );

  // ユーザーを更新
  const updateUser = useCallback(
    async (
      id: string,
      input: UpdateUserInput
    ): Promise<{ success: boolean; errors?: string[] }> => {
      try {
        setOperationError(null);

        return await withUsersLock(() => {
          const users = saved.current;

          // 対象ユーザーを検索
          const targetUser = users.find((user) => user.id === id);
          if (!targetUser) {
            return {
              success: false,
              errors: ['ユーザーが見つかりません'],
            };
          }

          // バリデーション
          const existingEmails = users
            .filter((user) => user.id !== id)
            .map((user) => user.email.toLowerCase());
          const validationErrors = validateUpdateUserInput(
            input,
            existingEmails,
            targetUser.email
          );

          if (hasValidationErrors(validationErrors)) {
            return {
              success: false,
              errors: validationErrors.map((err) => err.message),
            };
          }

          // ユーザー情報を更新
          const updatedUsers = users.map((user) => {
            if (user.id === id) {
              return {
                ...user,
                name: input.name?.trim() ?? user.name,
                email: input.email?.trim().toLowerCase() ?? user.email,
                updatedAt: new Date(),
              };
            }
            return user;
          });

          persist(updatedUsers);

          return { success: true };
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : 'ユーザーの更新に失敗しました';
        // フォーム内に表示し、編集中の入力を一覧ごと破棄しない。
        return { success: false, errors: [errorMessage] };
      }
    },
    [persist]
  );

  // ユーザーを削除
  const deleteUser = useCallback(
    async (id: string): Promise<{ success: boolean; error?: string }> => {
      try {
        setOperationError(null);

        return await withUsersLock(() => {
          const users = saved.current;

          // 対象ユーザーが存在するかチェック
          const userExists = users.some((user) => user.id === id);
          if (!userExists) {
            return {
              success: false,
              error: 'ユーザーが見つかりません',
            };
          }

          // ユーザーを削除
          const updatedUsers = users.filter((user) => user.id !== id);
          persist(updatedUsers);

          return { success: true };
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : 'ユーザーの削除に失敗しました';
        setOperationError(errorMessage);
        return {
          success: false,
          error: errorMessage,
        };
      }
    },
    [persist]
  );

  // 検索クエリを設定
  const setSearchQuery = useCallback((query: string): void => {
    // 検索クエリのバリデーション
    const validationErrors = validateSearchQuery(query);
    if (hasValidationErrors(validationErrors)) {
      setOperationError(validationErrors[0].message);
      return;
    }

    setOperationError(null);
    setSearchQueryState(query);
  }, []);

  // 検索をクリア
  const clearSearch = useCallback((): void => {
    setSearchQueryState('');
    setOperationError(null);
  }, []);

  // IDでユーザーを取得
  const getUserById = useCallback(
    (id: string): User | undefined => {
      return users.find((user) => user.id === id);
    },
    [users]
  );

  // ユーザー数を取得
  const getUserCount = useCallback((): number => {
    return users.length;
  }, [users.length]);

  // 全データをクリア
  const clearAllUsers = useCallback(async (): Promise<void> => {
    try {
      setOperationError(null);

      await withUsersLock(() => persist([]));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'データのクリアに失敗しました';
      setOperationError(errorMessage);
    }
  }, [persist]);

  return {
    // 状態
    users,
    filteredUsers,
    searchQuery,
    error,
    stats,

    // CRUD操作
    addUser,
    updateUser,
    deleteUser,

    // 検索・フィルタリング
    setSearchQuery,
    clearSearch,

    // ユーティリティ
    getUserById,
    getUserCount,
    clearAllUsers,
  };
};
