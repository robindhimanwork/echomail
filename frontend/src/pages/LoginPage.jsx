function LoginPage({ onLogin, status }) {
  return (
    <main className="page themeLight loginPage">
      <div className="card loginCard loginHero">
        <h1>Sign in to Echo Mail</h1>
        <p>Login with Google first, then you can send applications.</p>
        <button type="button" onClick={onLogin} className="loginBtn">
          Sign in with Google
        </button>
        {status?.text ? <p className={status.type}>{status.text}</p> : null}
      </div>
    </main>
  );
}

export default LoginPage;
