const english = new URLSearchParams(location.search).get('lang') === 'en';
const byId = (id) => document.getElementById(id);
if (english) {
  document.documentElement.lang = 'en';
  document.title = 'Forum 3D · Try an interactive event map';
  byId('locale').href = './join.html';
  byId('locale').textContent = 'UZ';
  document.querySelectorAll('[data-en]').forEach((node) => {
    node.textContent = node.dataset.en;
  });
  document.querySelectorAll('[data-view]').forEach((link) => {
    const url = new URL(link.href);
    url.searchParams.set('lang', 'en');
    link.href = url.href;
  });
}

// Only share the public entry point. Never copy a draft or host startup parameters.
const page = new URL('./join.html', location.href);
if (english) page.searchParams.set('lang', 'en');
const invitation = english
  ? 'Can you find the coffee break in this 3D venue? Try Forum 3D and tell us where you got stuck. Contributors can pick a GitHub task.'
  : '3D xaritadan kofe-breyk joyini topa olasizmi? Forum 3D’ni telefonda sinab, qaysi joyi noqulay bo‘lganini yozib qoldiring. Dasturchilar uchun GitHub’da ochiq vazifalar ham bor.';
const share = new URL('https://t.me/share/url');
share.searchParams.set('url', page.href);
share.searchParams.set('text', invitation);
byId('telegram').href = share.href;
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(page.href);
    byId('result').textContent = english ? 'Link copied.' : 'Havola nusxalandi.';
  } catch {
    byId('result').textContent = page.href;
  }
};
