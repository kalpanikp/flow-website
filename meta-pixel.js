/* Meta Pixel for flow-avenue.com
   Set FLOW_PIXEL_ID to the Dataset/Pixel ID from Events Manager (Flow DLF business).
   While it is empty, nothing loads and nothing is sent.

   Events sent:
   - PageView           every page
   - ViewContent        party-package page opened
   - PackageSelected    (custom) a party package is picked on the package page
   - Lead               "Enquire on WhatsApp" on the party-package page
   - Contact            any other WhatsApp link, and any phone-number tap */
(function () {
  var FLOW_PIXEL_ID = '1728823914309871';
  if (!FLOW_PIXEL_ID || window.fbq) return;

  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');

  fbq('init', FLOW_PIXEL_ID);
  fbq('track', 'PageView');

  var path = location.pathname.toLowerCase();
  var isPackage = path.indexOf('flowpartypackage') !== -1;
  if (isPackage) fbq('track', 'ViewContent', { content_name: 'Flow Party Package', content_category: 'Party Package' });

  // New Year's Eve booking page (/nye)
  var isNye = /^\/nye(\.html)?\/?$/.test(path);
  if (isNye) fbq('track', 'ViewContent', { content_name: "New Year's Eve 2026", content_category: 'NYE' });

  function ctx() { try { return window.CPLS_CONTEXT ? window.CPLS_CONTEXT() : null; } catch (e) { return null; } }

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button,[data-id]');
    if (!el) return;
    var href = (el.getAttribute('href') || '').toLowerCase();

    // package picks on the party-package page
    if (isPackage && el.closest('#pkGrid .pk, #tierSeg button')) {
      var name = (el.dataset && el.dataset.id) || '';
      fbq('trackCustom', 'PackageSelected', { content_name: name || 'Party Package' });
      return;
    }
    // WhatsApp
    if (el.id === 'waBtn' || href.indexOf('wa.me') !== -1 || href.indexOf('whatsapp') !== -1) {
      if (isNye && el.id === 'waBtn') {
        var n = window.NYE_CONTEXT ? window.NYE_CONTEXT() : {};
        fbq('track', 'Lead', { content_name: 'NYE WhatsApp Booking', content_category: 'NYE', currency: 'INR', value: n.value || 0, num_items: n.guests || 0 });
      } else if (isPackage) {
        var c = ctx(), p = { content_name: 'Party Package WhatsApp Enquiry', currency: 'INR' };
        if (c) { p.content_category = c.package || 'Party Package'; if (+c.estimate) p.value = +c.estimate; if (c.guests) p.num_items = +c.guests || undefined; }
        fbq('track', 'Lead', p);
      } else {
        fbq('track', 'Contact', { content_name: 'WhatsApp', content_category: path || '/' });
      }
      return;
    }
    // phone taps
    if (href.indexOf('tel:') === 0) fbq('track', 'Contact', { content_name: 'Phone call', content_category: isPackage ? 'Party Package' : (path || '/') });
  }, true);
})();
