// Week 10: the page pattern. init -> load (RestClient.get) -> render (data -> HTML) -> listen -> after a change, load again.
const App = {
  books: [],

  init() {
    $('#login-form').on('submit', e => { e.preventDefault(); App.login(); });   // no reload, no password in the URL
    $('#logout').on('click', () => { Auth.logout(); App.show(); });
    $('#search').on('input', () => App.renderBooks());                         // filters data we already have
    // The cards are created later, so listen on their containers ("delegated" events).
    $('#book-list').on('click', '.borrow', function () { App.borrow($(this).data('id')); })
                   .on('click', '.delete', function () { App.remove($(this).data('id')); });
    $('#loan-list').on('click', '.return', function () { App.giveBack($(this).data('id')); });
    document.addEventListener('shelfie:notify', e => { App.toast(e.detail.message); if (e.detail.where === 'login') App.show(); });
    App.show();
  },

  show() {
    const member = Auth.member();
    $('#login-form').prop('hidden', !!member);
    $('#library, #who').prop('hidden', !member);
    if (!member) return;
    $('#who-name').text(`${member.name} (${member.role})`);
    $('#loans-title').text(member.role === 'librarian' ? 'All loans' : 'My loans');
    App.load();
  },

  login() {
    const form = $('#login-form')[0];
    RestClient.post('auth/login', { email: form.email.value, password: form.password.value }, response => {
      Auth.saveToken(response.token);
      form.reset();
      App.toast(`Welcome, ${response.member.name}`);
      App.show();
    }, message => App.toast(message));   // 401 on the login page: stay here, show the message
  },

  load() {
    RestClient.get('books', books => { App.books = books; App.renderBooks(); });   // render INSIDE the callback
    RestClient.get('loans', loans => App.renderLoans(loans));
  },

  renderBooks() {
    const q = $('#search').val().toLowerCase();
    const librarian = Auth.member()?.role === 'librarian';
    $('#book-list').empty().append(App.books.filter(b => b.title.toLowerCase().includes(q)).map(b =>
      $('<li class="card">').append(
        $('<span>').append($('<strong>').text(b.title), ' ', $('<span class="muted">').text(`${b.author}, ${b.year}`)),
        $('<span>').append(
          $('<button class="borrow" type="button">').text(b.on_loan ? 'On loan' : 'Borrow').prop('disabled', !!b.on_loan).attr('data-id', b.id),
          librarian ? $('<button class="danger delete" type="button">').text('Delete').attr('data-id', b.id) : null))));   // hiding is UX; the 403 is the security
  },

  renderLoans(loans) {
    $('#loan-list').empty().append(loans.length ? loans.map(l =>
      $('<li class="card">').append(
        $('<span>').append($('<strong>').text(l.book), ' ', $('<span class="muted">').text(`${l.member} · due ${l.due_on}${l.returned_on ? ' · returned ' + l.returned_on : ''}`)),
        l.returned_on ? null : $('<button class="secondary return" type="button">').text('Return').attr('data-id', l.id))) : $('<li class="muted">').text('No loans.'));
  },

  borrow(id) { RestClient.post('loans', { book_id: id }, loan => { App.toast(`Borrowed ${loan.book}, due ${loan.due_on}`); App.load(); }, App.toast); },
  giveBack(id) { RestClient.put(`loans/${id}/return`, null, loan => { App.toast(loan.late_fee ? `Returned. Late fee: €${loan.late_fee.toFixed(2)}` : 'Returned, no fee'); App.load(); }, App.toast); },
  remove(id) { RestClient.delete(`books/${id}`, () => { App.toast('Book deleted'); App.load(); }, App.toast); },

  toast(message) { $('#toast').text(message).prop('hidden', false); clearTimeout(App.timer); App.timer = setTimeout(() => $('#toast').prop('hidden', true), 4000); },
};

$(App.init);
