import { UserManagementApp } from './components/UserManagementApp/UserManagementApp';
import './App.css';

/**
 * メインアプリケーションコンポーネント
 * 描画中のエラーは main.tsx の ErrorBoundary が受け止める。
 */
function App(): JSX.Element {
  return (
    <div className="App">
      <UserManagementApp
        title="ユーザー管理システム"
        subtitle="Claude Codeで作成したシンプルなWebアプリケーション"
        debugMode={import.meta.env.DEV}
      />
    </div>
  );
}

export default App;
