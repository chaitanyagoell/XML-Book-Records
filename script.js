let allBooks = [];

async function loadBooks() {
  try {
    const response = await fetch('books.xml');
    if (!response.ok) throw new Error('Could not load books.xml');
    const xmlText = await response.text();
    const xml = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (xml.querySelector('parsererror')) throw new Error('The XML file contains a formatting error.');
    allBooks = Array.from(xml.querySelectorAll('book')).map(node => ({
      id: node.getAttribute('id'),
      title: getText(node, 'title'),
      author: getText(node, 'author'),
      publisher: getText(node, 'publisher'),
      year: getText(node, 'year'),
      category: getText(node, 'category'),
      language: getText(node, 'language'),
      description: getText(node, 'description'),
      genre: getText(node, 'genre'),
      themes: getText(node, 'themes'),
      characters: getText(node, 'characters'),
      readingNote: getText(node, 'reading_note')
    }));
    showHomeCount();
    setupCatalogue();
    showBookDetails();
  } catch (error) {
    const target = document.querySelector('#book-table-body, #book-detail');
    if (target) target.innerHTML = `<tr><td class="empty-state">${escapeHTML(error.message)}. Please open this project with VS Code Live Server.</td></tr>`;
    console.error(error);
  }
}
function getText(parent, tag) {
  return parent.querySelector(tag)?.textContent.trim() || '';
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function showHomeCount() {
  const count = document.getElementById('home-total');
  if (count) count.textContent = allBooks.length;
}
function setupCatalogue() {
  const body = document.getElementById('book-table-body');
  if (!body) return;
  fillSelect('category-filter', [...new Set(allBooks.map(b => b.category))].sort());
  fillSelect('year-filter', [...new Set(allBooks.map(b => b.year))].sort((a,b) => b-a));
  fillSelect('author-filter', [...new Set(allBooks.map(b => b.author))].sort());
  renderTable(allBooks);
  const search = document.getElementById('search-input');
  [search, document.getElementById('category-filter'), document.getElementById('year-filter'), document.getElementById('author-filter')].forEach(control => control.addEventListener('input', applyFilters));
  document.getElementById('clear-filters').addEventListener('click', () => {
    search.value = '';
    document.getElementById('category-filter').value = '';
    document.getElementById('year-filter').value = '';
    document.getElementById('author-filter').value = '';
    applyFilters();
  });
  const chips = document.getElementById('category-chips');
  [...new Set(allBooks.map(b => b.category))].sort().forEach(category => {
    const button = document.createElement('button');
    button.className = 'chip'; button.textContent = category;
    button.addEventListener('click', () => {
      document.getElementById('category-filter').value = category;
      applyFilters();
      document.querySelector('.catalogue-toolbar').scrollIntoView({behavior:'smooth'});
    });
    chips.appendChild(button);
  });
}
function fillSelect(id, values) {
  const select = document.getElementById(id);
  values.forEach(value => {
    const option = document.createElement('option'); option.value = value; option.textContent = value; select.appendChild(option);
  });
}
function applyFilters() {
  const query = document.getElementById('search-input').value.toLowerCase();
  const category = document.getElementById('category-filter').value;
  const year = document.getElementById('year-filter').value;
  const author = document.getElementById('author-filter').value;
  const filtered = allBooks.filter(book =>
    [book.id, book.title, book.author].some(value => value.toLowerCase().includes(query)) &&
    (!category || book.category === category) && (!year || book.year === year) && (!author || book.author === author)
  );
  renderTable(filtered);
}
function renderTable(books) {
  const body = document.getElementById('book-table-body');
  const count = document.getElementById('results-count');
  count.textContent = `${books.length} book${books.length === 1 ? '' : 's'} found`;
  if (!books.length) {
    body.innerHTML = '<tr><td colspan="7" class="empty-state">No books match your filters. Try clearing them.</td></tr>';
    return;
  }
  body.innerHTML = books.map(book => `<tr data-id="${escapeHTML(book.id)}" tabindex="0" aria-label="View ${escapeHTML(book.title)}"><td>${escapeHTML(book.id)}</td><td>${escapeHTML(book.title)}</td><td>${escapeHTML(book.author)}</td><td>${escapeHTML(book.category)}</td><td>${escapeHTML(book.year)}</td><td>${escapeHTML(book.language)}</td><td class="row-link">→</td></tr>`).join('');
  body.querySelectorAll('tr[data-id]').forEach(row => {
    const open = () => location.href = `book.html?id=${encodeURIComponent(row.dataset.id)}`;
    row.addEventListener('click', open);
    row.addEventListener('keydown', event => { if (event.key === 'Enter') open(); });
  });
}
function showBookDetails() {
  const target = document.getElementById('book-detail');
  if (!target) return;
  const id = new URLSearchParams(location.search).get('id');
  const book = allBooks.find(item => item.id === id) || allBooks[0];
  if (!book) { target.textContent = 'No book records are available.'; return; }
  document.title = `${book.title} | PageTurner`;
  target.innerHTML = `<div class="detail-top"><span class="detail-id">BOOK RECORD / ${escapeHTML(book.id)}</span><h1>${escapeHTML(book.title)}</h1><p class="author">Written by ${escapeHTML(book.author)}</p><span class="tag">${escapeHTML(book.category)}</span></div><div class="detail-content"><div class="detail-section"><p class="eyebrow">THE STORY / THE SUBJECT</p><h2>About this book</h2><p>${escapeHTML(book.description || 'No description is available for this book.')}</p></div><div class="detail-section extra-details"><div><span class="detail-label">GENRE</span><p>${escapeHTML(book.genre || book.category)}</p></div><div><span class="detail-label">KEY THEMES</span><p>${escapeHTML(book.themes || 'Not specified')}</p></div><div><span class="detail-label">CHARACTERS / PEOPLE</span><p>${escapeHTML(book.characters || 'Not specified')}</p></div><div><span class="detail-label">WHO MIGHT ENJOY IT?</span><p>${escapeHTML(book.readingNote || 'Readers interested in this subject.')}</p></div></div><div class="detail-section"><p class="eyebrow">PUBLICATION INFORMATION</p><h2>Book details</h2><div class="metadata-grid"><div class="metadata-item"><span>BOOK IDENTIFIER</span><strong>${escapeHTML(book.id)}</strong></div><div class="metadata-item"><span>AUTHOR</span><strong>${escapeHTML(book.author)}</strong></div><div class="metadata-item"><span>PUBLISHER</span><strong>${escapeHTML(book.publisher)}</strong></div><div class="metadata-item"><span>PUBLICATION YEAR</span><strong>${escapeHTML(book.year)}</strong></div><div class="metadata-item"><span>CATEGORY</span><strong>${escapeHTML(book.category)}</strong></div><div class="metadata-item"><span>LANGUAGE</span><strong>${escapeHTML(book.language)}</strong></div></div></div><a class="button primary" href="catalogue.html">Back to all books →</a></div>`;
}
document.addEventListener('DOMContentLoaded', loadBooks);
