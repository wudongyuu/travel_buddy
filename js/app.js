document.addEventListener('DOMContentLoaded', function() {
  lucide.createIcons();
  setupNavigation();
});

function setupNavigation() {
  var currentPage = window.location.pathname;
  var pageMap = {
    'index.html': 'nav-home',
    'plan-form.html': 'nav-plan',
    'plan-result.html': 'nav-plan',
    'plan-companion.html': 'nav-companion',
    'expense-tracker.html': 'nav-expense',
    'post-trip.html': 'nav-diary',
    'my-trips.html': 'nav-home'
  };
  
  var currentNavId = pageMap[currentPage.split('/').pop()] || 'nav-home';
  
  var navItems = document.querySelectorAll('[data-dom-id^="nav-"]');
  navItems.forEach(function(item) {
    var domId = item.getAttribute('data-dom-id');
    if (domId === currentNavId) {
      item.style.color = 'hsl(var(--primary))';
      if (item.tagName === 'A') {
        item.style.fontWeight = '600';
      }
      if (item.tagName === 'A' && item.getAttribute('href')) {
        item.style.background = 'hsl(var(--accent))';
      }
    } else {
      item.style.color = 'hsl(var(--muted-foreground))';
      item.style.fontWeight = 'normal';
      item.style.background = 'transparent';
    }
  });
}

function adjustDays(delta) {
  var el = document.getElementById('duration');
  var val = parseInt(el.value) + delta;
  if (val < 1) val = 1;
  if (val > 30) val = 30;
  el.value = val;
  updateSummary();
}

function updateBudget(val) {
  var formatted = parseInt(val).toLocaleString('zh-CN');
  document.getElementById('budget-display').textContent = formatted + ' 元';
  var pct = ((val - 500) / (50000 - 500)) * 100;
  document.getElementById('budget').style.background = 'linear-gradient(to right, hsl(var(--primary)) ' + pct + '%, hsl(var(--border)) ' + pct + '%)';
  updateSummary();
}

function toggleTag(btn) {
  btn.classList.toggle('tag-active');
  updateSummary();
}

function selectCompanion(btn) {
  var group = document.getElementById('companion-group');
  var buttons = group.querySelectorAll('button');
  buttons.forEach(function(b) { b.classList.remove('companion-active'); });
  btn.classList.add('companion-active');
  updateSummary();
}

function selectPace(btn) {
  var group = document.getElementById('pace-group');
  var buttons = group.querySelectorAll('button');
  buttons.forEach(function(b) { b.classList.remove('pace-active'); });
  btn.classList.add('pace-active');
  updateSummary();
}

function updateSummary() {
  var dest = document.getElementById('destination').value;
  var destEl = document.getElementById('summary-destination');
  if (destEl) destEl.textContent = dest || '待选择';

  var days = document.getElementById('duration').value;
  var daysEl = document.getElementById('summary-dates');
  if (daysEl) daysEl.textContent = days + ' 天行程';

  var budget = document.getElementById('budget').value;
  var budgetFormatted = parseInt(budget).toLocaleString('zh-CN');
  var budgetEl = document.getElementById('summary-budget');
  if (budgetEl) budgetEl.textContent = budgetFormatted + ' 元/人';

  var activeTags = document.querySelectorAll('#interest-tags .tag-active');
  var interestsEl = document.getElementById('summary-interests');
  if (interestsEl) {
    if (activeTags.length > 0) {
      var tagNames = [];
      activeTags.forEach(function(t) { tagNames.push(t.getAttribute('data-tag')); });
      interestsEl.textContent = tagNames.join('、');
    } else {
      interestsEl.textContent = '待选择';
    }
  }

  var activeCompanion = document.querySelector('#companion-group .companion-active');
  var companionEl = document.getElementById('summary-companion');
  if (companionEl) {
    if (activeCompanion) {
      companionEl.textContent = activeCompanion.getAttribute('data-companion');
    } else {
      companionEl.textContent = '待选择';
    }
  }

  var activePace = document.querySelector('#pace-group .pace-active');
  var paceEl = document.getElementById('summary-pace');
  if (paceEl) {
    if (activePace) {
      var paceMap = { '悠闲': '悠闲放松', '适中': '适中均衡', '紧凑': '紧凑充实' };
      var paceVal = activePace.getAttribute('data-pace');
      paceEl.textContent = paceMap[paceVal] || paceVal;
    } else {
      paceEl.textContent = '适中均衡';
    }
  }
}

function switchDay(day) {
  var tabs = document.querySelectorAll('.day-tab');
  var contents = document.querySelectorAll('.day-content');
  tabs.forEach(function(tab) {
    if (tab.getAttribute('data-day') === day) {
      tab.style.background = 'hsl(var(--primary))';
      tab.style.color = 'hsl(var(--primary-foreground))';
    } else {
      tab.style.background = 'transparent';
      tab.style.color = 'hsl(var(--muted-foreground))';
    }
  });
  contents.forEach(function(content) {
    if (content.getAttribute('data-day') === day) {
      content.classList.remove('hidden');
    } else {
      content.classList.add('hidden');
    }
  });
}

function copyToClipboard(elementId) {
  var element = document.getElementById(elementId);
  if (element) {
    var text = element.textContent || element.innerText;
    navigator.clipboard.writeText(text).then(function() {
      showToast('已复制到剪贴板');
    }).catch(function() {
      showToast('复制失败，请手动复制');
    });
  }
}

function showToast(message) {
  var toast = document.createElement('div');
  toast.style.cssText = 'position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background: hsl(var(--primary)); color: hsl(var(--primary-foreground)); padding: 12px 24px; border-radius: 2rem; font-size: 14px; font-weight: 500; z-index: 1000; box-shadow: 0 4px 12px rgba(0,0,0,0.15); opacity: 0; transition: opacity 0.3s ease;';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(function() { toast.style.opacity = '1'; }, 10);
  setTimeout(function() {
    toast.style.opacity = '0';
    setTimeout(function() { toast.remove(); }, 300);
  }, 2000);
}

function generatePlan() {
  var dest = document.getElementById('destination').value;
  var duration = document.getElementById('duration').value;
  if (!dest || !duration) {
    showToast('请填写目的地和旅行天数');
    return;
  }
  window.location.href = 'plan-result.html';
}

function addExpense() {
  var amount = document.querySelector('.quick-add-form input[type="number"]').value;
  var note = document.querySelector('.quick-add-form input[type="text"]').value;
  if (!amount) {
    showToast('请输入金额');
    return;
  }
  showToast('记账成功');
  document.querySelector('.quick-add-form input[type="number"]').value = '';
  document.querySelector('.quick-add-form input[type="text"]').value = '';
}

function generateContent() {
  showToast('正在生成内容...');
  setTimeout(function() {
    showToast('内容生成成功');
  }, 1500);
}