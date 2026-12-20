(() => {
  const form = document.getElementById('order');
  const book = document.getElementById('book');
  const edition = document.getElementById('edition');
  const preview = document.getElementById('preview');
  const cover = document.getElementById('cover');
  const webp = document.getElementById('cover-webp');
  const title = document.getElementById('book-title');
  const back = document.getElementById('back');
  const submit = form.querySelector('button');
  const error = document.getElementById('error');
  const success = document.getElementById('success');
  const params = new URLSearchParams(location.search);
  const fields = form.querySelector('fieldset');
  const lang = ['cs', 'en'].includes(params.get('lang')) ? params.get('lang') : 'sr';

  const text = {
    sr: {
      home: 'Početna', books: 'Ostale knjige', sending: 'Slanje…'
    },
    en: {
      home: 'Home', books: 'Other books', languages: 'Language',
      title: 'Order a print copy',
      intro: 'No payment is due now. We’ll email you to confirm availability and the total price including shipping.',
      book: 'Book', choose: 'Choose a book', edition: 'Book language', copies: 'Number of copies',
      delivery: 'Contact and delivery', name: 'Full name', email: 'Email', street: 'Street and house number',
      city: 'Town or city', zip: 'Postal code', country: 'Country', note: 'Add a note (optional)',
      send: 'Send order', sending: 'Sending…',
      error: 'We couldn’t confirm receipt. Your details are still in the form. Try again or email your order to',
      success: 'Order sent', next: 'Thank you! Please wait for an email confirming availability and the total price including shipping before paying.',
      more: 'Browse other books'
    },
    cs: {
      home: 'Domů', books: 'Další knihy', languages: 'Jazyk',
      title: 'Objednat tištěnou knihu',
      intro: 'Teď nic neplatíš. Dostupnost knihy a celkovou cenu včetně poštovného ti potvrdíme e-mailem.',
      book: 'Kniha', choose: 'Vyber knihu', edition: 'Jazyk knihy', copies: 'Počet výtisků',
      delivery: 'Kontakt a doručení', name: 'Jméno a příjmení', email: 'E-mail', street: 'Ulice a číslo domu',
      city: 'Obec', zip: 'PSČ', country: 'Země', note: 'Přidat poznámku (nepovinné)',
      send: 'Odeslat objednávku', sending: 'Odesílám…',
      error: 'Přijetí objednávky se nepodařilo potvrdit. Údaje zůstaly ve formuláři. Zkus to znovu nebo pošli objednávku na',
      success: 'Objednávka byla odeslána', next: 'Děkujeme! S platbou počkej na e-mail s potvrzením dostupnosti a celkovou cenou včetně poštovného.',
      more: 'Prohlédnout další knihy'
    }
  }[lang];

  document.documentElement.lang = lang;
  if (lang !== 'sr') {
    document.title = text.title + ' | Marjan Mitrović';
    document.querySelectorAll('[data-text]').forEach(node => {
      node.textContent = text[node.dataset.text];
    });
    document.getElementById('languages').setAttribute('aria-label', text.languages);
    form.querySelector('textarea').setAttribute('aria-label', text.note);
  }
  const sendLabel = submit.textContent;
  const translations = {
    novo_ropstvo: {
      en: ['New Slavery', 'cover-en.png'],
      cs: ['Nové otroctví', 'cover-cz.png']
    },
    lidice: { cs: ['Mezi Lidicemi a Pražským jarem', 'cover-lidice-cz.jpg'] }
  };
  const selected = Array.from(book.options).find(option => option.dataset.id === params.get('knjiga'));
  if (selected) book.selectedIndex = selected.index;

  function showBook() {
    const option = book.selectedOptions[0];
    const id = option.dataset.id;
    const language = edition.selectedOptions[0].lang;
    const [label, image] = translations[id]?.[language] || [option.value, option.dataset.cover];
    option.textContent = label || text.choose || 'Izaberi knjigu';
    preview.hidden = !id;
    if (id) {
      title.textContent = label;
      if (webp) {
        const base = 'images/webp/' + image.replace(/\.\w+$/, '');
        webp.srcset = [320, 480, 640].map(width => base + '-' + width + '.webp ' + width + 'w').join(', ');
      }
      cover.src = 'images/' + image;
      form.elements.subject.value = 'Porudžbina štampanog izdanja – ' + option.value;
    }

    const home = id === 'novo_ropstvo';
    back.href = home ? { sr: 'index.html', en: 'index_en.html', cs: 'index_cz.html' }[lang] : 'knjige.html';
    document.getElementById('back-label').textContent = home ? text.home : text.books;
    document.querySelectorAll('#languages a').forEach(link => {
      const query = new URLSearchParams({ lang: link.lang });
      if (id) query.set('knjiga', id);
      link.href = 'porudzbina.html?' + query;
      if (link.lang === lang) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function chooseBook() {
    for (const option of book.options) {
      if (option.value) option.textContent = translations[option.dataset.id]?.[lang]?.[0] || option.value;
    }
    const available = translations[book.selectedOptions[0].dataset.id];
    for (const option of edition.options) {
      option.hidden = option.disabled = option.lang !== 'sr' && !available?.[option.lang];
    }
    edition.selectedIndex = Array.from(edition.options).findIndex(option =>
      option.lang === (available?.[lang] ? lang : 'sr')
    );
    showBook();
  }
  chooseBook();
  book.addEventListener('change', chooseBook);
  edition.addEventListener('change', showBook);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || form.hidden) return;
    const data = new FormData(form);
    error.hidden = true;
    fields.disabled = true;
    submit.disabled = true;
    submit.textContent = text.sending;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(form.action, {
        method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: controller.signal
      });
      if (!response.ok || response.redirected) throw new Error('Order not accepted');
      const result = await response.json();
      if (result.ok === false || result.error || result.errors?.length) throw new Error('Order not accepted');

      document.getElementById('summary').textContent =
        data.get('Broj primeraka') + ' × ' + title.textContent + ' · ' + edition.selectedOptions[0].textContent;
      form.hidden = true;
      document.getElementById('intro').hidden = true;
      document.querySelector('h1').hidden = true;
      success.hidden = false;
      success.focus();
      form.reset();
    } catch {
      const mail = document.getElementById('mail');
      mail.href = 'mailto:marjan.posao@gmail.com?subject=' + encodeURIComponent(data.get('subject'));
      error.hidden = false;
      error.scrollIntoView({ block: 'nearest' });
    } finally {
      clearTimeout(timeout);
      fields.disabled = false;
      submit.disabled = false;
      submit.textContent = sendLabel;
    }
  });
})();
