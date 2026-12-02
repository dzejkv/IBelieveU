// Week 10: the token in the browser. localStorage survives a reload; the browser can READ the payload,
// only the backend can VERIFY it.
const Auth = {
  KEY: 'shelfie_token',
  saveToken(token) { localStorage.setItem(this.KEY, token); },
  getToken() { return localStorage.getItem(this.KEY); },
  logout() { localStorage.removeItem(this.KEY); },
  /** The member inside the token: {id, name, role}, or null. UTF-8 safe, so "Hadžić" stays "Hadžić". */
  member() {
    const token = this.getToken();
    if (!token) return null;
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes)).member;
    } catch { return null; }
  },
};
