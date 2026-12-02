// Week 10: the only $.ajax in the app. Base URL, JSON both ways, the token and the error handling, written once.
const RestClient = {
  BASE: '/',   // the API runs on the same server as this page, so no CORS is needed

  request(method, url, data, onSuccess, onError) {
    $.ajax({
      url: this.BASE + url,
      type: method,
      contentType: 'application/json',               // we SEND JSON
      dataType: 'json',                              // we EXPECT JSON
      data: data ? JSON.stringify(data) : undefined,
      beforeSend(xhr) {
        const token = Auth.getToken();
        if (token) xhr.setRequestHeader('Authorization', 'Bearer ' + token);
      },
      success(response) { if (onSuccess) onSuccess(response); },
      error(xhr) { RestClient.handleError(xhr, onError); },
    });
  },
  get(url, onSuccess, onError) { this.request('GET', url, null, onSuccess, onError); },
  post(url, data, onSuccess, onError) { this.request('POST', url, data, onSuccess, onError); },
  put(url, data, onSuccess, onError) { this.request('PUT', url, data, onSuccess, onError); },
  delete(url, onSuccess, onError) { this.request('DELETE', url, null, onSuccess, onError); },

  /** jQuery calls error() for every status >= 400 and for "no answer at all" (status 0). */
  handleError(xhr, onError) {
    const message = xhr.responseJSON?.error;
    if (xhr.status === 0) return RestClient.notify('Cannot reach the server. Is the lab running?');
    if (xhr.status === 401 && Auth.getToken()) {     // a token we had stopped working: expired or changed
      Auth.logout();
      return RestClient.notify(message || 'Please log in again', 'login');
    }
    if (onError) return onError(message || 'Something went wrong', xhr.status);
    RestClient.notify(message || 'Something went wrong');
  },
  notify(message, where) { document.dispatchEvent(new CustomEvent('shelfie:notify', { detail: { message, where } })); },
};
