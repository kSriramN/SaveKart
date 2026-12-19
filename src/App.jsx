import React, { useState, useRef, useEffect } from 'react';
import Tesseract from 'tesseract.js';

import { localOnly, useWorkspace, useSyncStatus, write, recoveryKey, restore, startSync, keepSeparateCopy } from './storage';

const navigation = [
  { tab: 'input', en: 'Add', te: 'జోడించు', icon: <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M8 12h8m-4-4v8" /></> },
  { tab: 'templates', en: 'Templates', te: 'టెంప్లేట్లు', icon: <><rect x="7" y="6" width="13" height="15" rx="2" /><path d="M16 3H6a2 2 0 0 0-2 2v12m6-6h7m-7 4h5" /></> },
  { tab: 'list', en: 'My List', te: 'నా జాబితా', icon: <><path d="M2 4h3l2.2 11h11.5l2.1-8H6" /><circle cx="9" cy="19" r="1" /><circle cx="18" cy="19" r="1" /></> },
  { tab: 'history', en: 'History', te: 'చరిత్ర', icon: <><path d="M3.5 10a8.5 8.5 0 1 1 1.3 7.1M3 5v5h5m4-3v5l3 2" /></> },
  { tab: 'settings', en: 'Settings', te: 'సెట్టింగ్స్', icon: <><path d="M3 7h5m4 0h9M3 17h10m4 0h4" /><circle cx="10" cy="7" r="2.5" /><circle cx="15" cy="17" r="2.5" /></> },
];

const initialLists = [{ id: 'first', name: 'My List', items: [] }];
const copyItems = items => items.map(item => ({ ...item, id: crypto.randomUUID(), status: 'pending' }));
// Translation Dictionary
const translations = {
  en: {
    appTitle: 'SaveKart MVP',
    saveTag: '🏷️ Save money and time',
    tabInput: 'Add Items',
    tabList: 'My List',
    tabHistory: 'History',
    tabSettings: 'Settings',
    selectLang: 'Language:',
    scanBtn: '📷 Scan Receipt',
    scanningBtn: '⏳ Scanning...',
    writePlaceholder: 'Write item name here...',
    addBtn: 'Add Item',
    bulkTitle: 'Or paste a full shopping list:',
    clearHint: 'Tip: Select text and delete to clear.',
    loadListBtn: 'Load List 🚀',
    saveTemplateBtn: '💾 Save Template',
    loadTemplateBtn: '📂 Load',
    templatesTitle: 'Saved Templates',
    emptyList: 'Your list is empty.',
    qtyLabel: 'Qty:',
    pricePrompt: 'Amend Item Details:',
    saveBtn: 'Save',
    cancelBtn: 'Cancel',
    totalSpent: 'Total Spent:',
    unitSolid: 'Solids',
    unitLiquid: 'Liquids',
    categoryLabel: 'Category:',
    storeNamePlaceholder: 'Enter Store Name...',
    locationPlaceholder: 'Enter Location Name...',
    budgetPlaceholder: 'Set Trip Budget (Optional)...',
    endShoppingBtn: '🛑 End Shopping',
    sharePdfBtn: '📄 PDF',
    shareNativeBtn: '📤 Share List',
    bogoLabel: '🎁 Buy 1 Get 1 (BOGO) / Offer',
    bogoBadge: '🎁 BOGO',
    currencyLabel: 'Currency:',
    darkModeLabel: 'Dark Mode',
    notificationsLabel: 'Notification Alerts',
    dataMgmtTitle: 'Data Management',
    exportBtn: '⬆️ Export Data',
    importBtn: '⬇️ Import Data',
    catMgmtTitle: 'Manage Categories',
    addCatBtn: '+ Add Category',
    contactDev: 'Contact Developer',
    version: 'Version 1.4.0',
    devId: 'Developer: IntellRamTech',
    itemAddedToast: '✅ Item Added!',
    listLoadedToast: '🚀 List Loaded!',
    budgetWarning: '⚠️ Warning: You have exceeded your budget!',
    tripSummaryTitle: '🎉 Trip Complete!',
    durationLabel: 'Duration:',
    thisMonthSpend: 'Total Spent This Month:',
    closeBtn: 'Awesome!'
  },
  te: {
    appTitle: 'సేవ్‌కార్ట్ (SaveKart)',
    saveTag: '🏷️ డబ్బు మరియు సమయాన్ని ఆదా చేయండి',
    tabInput: 'జోడించండి',
    tabList: 'నా జాబితా',
    tabHistory: 'చరిత్ర',
    tabSettings: 'సెట్టింగ్స్',
    selectLang: 'భాష:',
    scanBtn: '📷 రసీదుని స్కాన్ చేయండి',
    scanningBtn: '⏳ స్కాన్ అవుతోంది...',
    writePlaceholder: 'వస్తువు పేరు రాయండి...',
    addBtn: 'జోడించు',
    bulkTitle: 'లేదా లిస్ట్‌ను పేస్ట్ చేయండి:',
    clearHint: 'చిట్కా: క్లియర్ చేయడానికి వచనాన్ని తొలగించండి.',
    loadListBtn: 'లిస్ట్‌ను లోడ్ చెయ్యి 🚀',
    saveTemplateBtn: '💾 సేవ్ చేయండి',
    loadTemplateBtn: '📂 లోడ్',
    templatesTitle: 'సేవ్ చేసిన టెంప్లేట్‌లు',
    emptyList: 'మీ జాబితా ఖాళీగా ఉంది.',
    qtyLabel: 'పరిమాణం:',
    pricePrompt: 'వివరాలను సవరించండి:',
    saveBtn: 'సేవ్',
    cancelBtn: 'క్యాన్సిల్',
    totalSpent: 'మొత్తం ఖర్చు:',
    unitSolid: 'ఘనపదార్థాలు',
    unitLiquid: 'ద్రవాలు',
    categoryLabel: 'వర్గం:',
    storeNamePlaceholder: 'స్టోర్ పేరు రాయండి...',
    locationPlaceholder: 'ప్రాంతం పేరు రాయండి...',
    budgetPlaceholder: 'బడ్జెట్ సెట్ చేయండి (ఐచ్ఛికం)...',
    endShoppingBtn: '🛑 షాపింగ్ ముగించండి',
    sharePdfBtn: '📄 PDF',
    shareNativeBtn: '📤 షేర్ చేయండి',
    bogoLabel: '🎁 బై 1 గెట్ 1 (BOGO)',
    bogoBadge: '🎁 BOGO',
    currencyLabel: 'కరెన్సీ (Currency):',
    darkModeLabel: 'డార్క్ మోడ్',
    notificationsLabel: 'నోటిఫికేషన్లు',
    dataMgmtTitle: 'డేటా నిర్వహణ',
    exportBtn: '⬆️ డేటా ఎగుమతి',
    importBtn: '⬇️ డేటా దిగుమతి',
    catMgmtTitle: 'వర్గాల నిర్వహణ',
    addCatBtn: '+ వర్గాన్ని జోడించండి',
    contactDev: 'డెవలపర్‌ను సంప్రదించండి',
    version: 'వెర్షన్ 1.4.0',
    devId: 'డెవలపర్: IntellRamTech',
    itemAddedToast: '✅ వస్తువు జోడించబడింది!',
    listLoadedToast: '🚀 జాబితా లోడ్ చేయబడింది!',
    budgetWarning: '⚠️ హెచ్చరిక: మీరు మీ బడ్జెట్ దాటారు!',
    tripSummaryTitle: '🎉 షాపింగ్ పూర్తయింది!',
    durationLabel: 'సమయం:',
    thisMonthSpend: 'ఈ నెల మొత్తం ఖర్చు:',
    closeBtn: 'అద్భుతం!'
  }
};

const getSmartIcon = (name) => {
  const n = name.toLowerCase();
  if (n.includes('rice') || n.includes('బియ్యం')) return '🍚';
  if (n.includes('milk') || n.includes('పాలు')) return '🥛';
  if (n.includes('egg') || n.includes('గుడ్డు')) return '🥚';
  if (n.includes('sugar') || n.includes('చక్కెర')) return '🍬';
  if (n.includes('dal') || n.includes('పప్పు')) return '🥣';
  if (n.includes('apple') || n.includes('ఆపిల్')) return '🍎';
  if (n.includes('onion') || n.includes('ఉల్లిపాయ')) return '🧅';
  if (n.includes('oil') || n.includes('నూనె')) return '🛢️';
  if (n.includes('soap') || n.includes('సబ్బు')) return '🧼';
  if (n.includes('chicken') || n.includes('చికెన్')) return '🍗';
  if (n.includes('vegetable') || n.includes('కూరగాయలు')) return '🥦';
  if (n.includes('peanut') || n.includes('వేరుశెనగ')) return '🥜';
  return '🛍️'; 
};

export default function App() {
  const data = useWorkspace();
  const syncStatus = useSyncStatus();
  useEffect(startSync, []);
  const [activeTab, setActiveTab] = useState('input');
  const [target, setTarget] = useState('list');
  const [entry, setEntry] = useState(null);
  const destinationDialog = useRef(null);
  const purchaseDialog = useRef(null);
  const [priceChanged, setPriceChanged] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const lists = data.lists ?? initialLists;
  const list = lists.find(row => row.id === data.selectedList) ?? lists[0];
  const { items, storeName = '', locationName = '', tripBudget = '', firstUpdate, lastUpdate } = list;
  const { lang = 'en', currency = '₹', darkMode = false, notifications = true,
    history = [], templates = [], draft = [] } = data;
  const field = key => value => write(() => ({ [key]: value }));
  const setLang = field('lang'), setCurrency = field('currency'), setDarkMode = field('darkMode');
  const setNotifications = field('notifications'), setCategories = field('categories');
  const updateList = patch => write(current => ({
    lists: (current.lists ?? initialLists).map(row => row.id === list.id ? { ...row, ...patch(row) } : row)
  }));
  const setItems = items => updateList(() => ({ items }));
  const setStoreName = storeName => updateList(() => ({ storeName }));
  const setLocationName = locationName => updateList(() => ({ locationName }));
  const setTripBudget = tripBudget => updateList(() => ({ tripBudget }));

  const telugu = lang === 'te';
  const label = (en, te) => telugu ? te : en;
  // Calculator States
  const [calcAmount, setCalcAmount] = useState('');
  const [calcPercent, setCalcPercent] = useState('');
  
  // NEW: Toast Notification & Summary Modal State
  const [toastMsg, setToastMsg] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  
  const categories = data.categories ?? [
    { id: 'cat_heavy', name: '📦 Heavy & Solid (Base)' },
    { id: 'cat_regular', name: '🥫 Regular Groceries' },
    { id: 'cat_delicate', name: '🥚 Delicate & Brittle (Top)' },
    { id: 'cat_uncategorized', name: '❓ Uncategorized' }
  ];
  const [newCatInput, setNewCatInput] = useState('');

  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemUnit, setNewItemUnit] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('cat_regular');
  
  const [rawInput, setRawInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef(null);
  
  const [editData, setEditData] = useState(null);

  const t = translations[lang];
  const dialogClass = `m-auto w-[calc(100%-2rem)] max-w-sm max-h-[85dvh] overflow-y-auto rounded-2xl p-5 space-y-3 backdrop:bg-black/60 ${darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`;
  const optionClass = 'block w-full text-left border rounded-lg p-3 [overflow-wrap:anywhere]';

  const baseInputClass = 'min-w-0 max-w-full ' + (darkMode 
    ? 'bg-gray-700 text-white border-gray-600 focus:ring-blue-400' 
    : 'bg-white text-black border-gray-300 focus:ring-blue-500');

  // Helper to show brief toast notification
  const showToast = (message) => {
    setToastMsg(message);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleScanClick = () => {
    fileInputRef.current.click(); 
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsScanning(true);
    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: m => console.log(m) 
      });
      
      setRawInput(prev => prev + (prev ? '\n' : '') + result.data.text);
      alert("Scan complete! Review the text.");
    } catch (error) {
      console.error(error);
      alert("Failed to read text from image.");
    } finally {
      setIsScanning(false);
      e.target.value = null; 
    }
  };

  const handlePrintPDF = () => window.print();

  const handleNativeShare = async () => {
    let shareText = `🛒 ${t.appTitle}\n${storeName ? '🏪 ' + storeName : ''}\n${locationName ? '📍 ' + locationName : ''}\n\n`;
    items.forEach(i => {
      shareText += `${i.status === 'done' ? '✅' : '❌'} ${i.name} (${i.quantity}) ${i.isBogo ? '['+t.bogoBadge+']' : ''} ${i.status === 'done' ? '- '+currency+i.actualPrice : ''}\n`;
    });
    shareText += `\n${label('List total', 'జాబితా మొత్తం')} ${currency}${listTotal.toFixed(2)}`;
    shareText += `\n💰 ${t.totalSpent} ${currency}${spent.toFixed(2)}`;
    if (navigator.share) await navigator.share({ title: t.appTitle, text: shareText });
    else { navigator.clipboard.writeText(shareText); alert("Copied to clipboard!"); }
  };

  function chooseDestination(added, bulk = false) {
    if (!added.length) return;
    setEntry({ added, bulk });
    destinationDialog.current.showModal();
  }

  function saveEntry(destination) {
    const { added, bulk } = entry;
    if (destination === 'draft') {
      write(current => ({ draft: [...(current.draft ?? []), ...added] }));
      setTarget('draft');
    } else if (destination === 'new-list' || destination === 'new-template') {
      const newList = destination === 'new-list';
      const name = prompt(newList ? label('List name', 'జాబితా పేరు') : label('Template name', 'టెంప్లేట్ పేరు'));
      if (!name?.trim()) return;
      if (newList) createList(name, added);
      else saveTemplate(added, name);
    } else if (destination.startsWith('template:')) {
      const id = destination.slice(9);
      write(current => ({ templates: current.templates.map(row => row.id === id
        ? { ...row, list: [...row.list, ...added] } : row) }));
      setActiveTab('templates');
    } else {
      write(current => ({
        lists: (current.lists ?? initialLists).map(row => row.id === destination
          ? { ...row, items: [...row.items, ...added] } : row),
        selectedList: destination
      }));
      setActiveTab('list');
    }
    if (bulk) setRawInput('');
    else {
      setNewItemName('');
      setNewItemQty(1);
      setNewItemUnit('');
      setNewItemCategory('cat_regular');
    }
    destinationDialog.current.close();
    setEntry(null);
    showToast(t.itemAddedToast);
  }

  function saveTemplate(source, name, clearDraft = false) {
    if (!name?.trim() || !source.length) return;
    write(current => ({ templates: [...(current.templates ?? []),
      { id: crypto.randomUUID(), name: name.trim(), list: copyItems(source) }],
      ...(clearDraft ? { draft: [] } : {}) }));
    setTemplateName('');
    setActiveTab('templates');
  }

  function createList(name, source = []) {
    if (!name?.trim()) return;
    const id = crypto.randomUUID();
    write(current => ({ lists: [...(current.lists ?? initialLists),
      { id, name: name.trim(), items: copyItems(source) }], selectedList: id }));
    setActiveTab('list');
  }

  function openEntry(destination) {
    setTarget(destination);
    setActiveTab('input');
  }

  const listTotal = items.reduce((sum, item) => sum + item.actualPrice, 0);
  const purchased = items.filter(item => item.status === 'done');
  const spent = items.reduce((sum, item) => sum + (item.status === 'done' ? item.actualPrice : 0), 0);
  function updateItem(next) {
    const old = items.find(item => item.id === next.id);
    const total = spent - (old.status === 'done' ? old.actualPrice : 0)
      + (next.status === 'done' ? next.actualPrice : 0);
    if (tripBudget && total > Number(tripBudget) && spent <= Number(tripBudget)) alert(t.budgetWarning);
    const now = new Date().getTime();
    updateList(row => ({ items: row.items.map(item => item.id === next.id ? next : item),
      firstUpdate: row.firstUpdate ?? now, lastUpdate: now }));
  }

  const handleParseList = () => {
    if (!rawInput.trim()) return;
    const parsedItems = rawInput.split('\n').map(line => {
      let clean = line.replace(/^(\[.*?\]|-|\*|\d+\.)\s*/, '').trim();
      if (!clean) return null;
      const lower = clean.toLowerCase();
      let name = clean;
      let quantity = '';

      if (/[-–:>]+/.test(clean)) {
        const parts = clean.split(/[-–:>]|->/);
        name = parts[0].trim();
        quantity = parts.slice(1).join('-').trim();
      } else {
        const match = clean.match(/(.*?)\s+(\d+\.?\d*\s*[a-zA-Z]*)$/);
        if (match) {
          name = match[1].trim();
          quantity = match[2].trim();
        }
      }
      return {
        id: crypto.randomUUID(),
        name: name || clean,
        quantity: quantity,
        actualPrice: 0,
        status: 'pending',
        categoryId: 'cat_uncategorized',
        isBogo: lower.includes('bogo') || lower.includes('free') || lower.includes('ఉచితం')
      };
    }).filter(i => i !== null);
    
    chooseDestination(parsedItems, true);
 
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    chooseDestination([{ 
      id: crypto.randomUUID(), 
      name: newItemName.trim(), 
      quantity: `${newItemQty} ${newItemUnit}`.trim(), 
      actualPrice: 0, 
      status: 'pending', 
      categoryId: newItemCategory, 
      isBogo: false 
    }]);

  };

  const handleAddCategory = () => {
    if (!newCatInput.trim()) return;
    const newCategories = [...categories];
    newCategories.splice(newCategories.length - 1, 0, { id: `cat_${Date.now()}`, name: newCatInput });
    setCategories(newCategories);
    setNewCatInput('');
  };

  const handleEndShopping = () => {
    if (!storeName.trim() || !locationName.trim()) {
      alert("Please enter the Store Name and Location before ending the shopping trip.");
      return;
    }
    if (!purchased.length) return alert(label('Mark purchased items before ending the trip.', 'కొన్న వస్తువులను గుర్తించండి.'));

    let durationStr = "0 mins";
    if (firstUpdate && lastUpdate) {
      const diffMins = Math.max(1, Math.round((lastUpdate - firstUpdate) / 60000));
      durationStr = `${diffMins} min(s)`;
    }

    const tripTotal = spent;
    
    // Calculate Monthly Spend
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlySpend = history.reduce((sum, trip) => {
      const tripDate = new Date(trip.rawDate);
      if (tripDate.getMonth() === currentMonth && tripDate.getFullYear() === currentYear) {
        return sum + parseFloat(trip.total);
      }
      return sum;
    }, 0) + tripTotal;

    const newHistory = {
      id: crypto.randomUUID(),
      date: new Date().toLocaleDateString(),
      rawDate: new Date().toISOString(),
      store: storeName,
      location: locationName,
      duration: durationStr,
      total: tripTotal.toFixed(2),
      itemCount: items.filter(item => item.status === 'done').length
    };

    write(current => ({ history: [...(current.history ?? []), newHistory],
      lists: (current.lists ?? initialLists).map(row => row.id === list.id
        ? { id: row.id, name: row.name, items: row.items.filter(item => item.status !== 'done') } : row) }));
    
    // Show Summary Modal instead of instantly disappearing
    setSummaryData({
      duration: durationStr,
      total: tripTotal.toFixed(2),
      monthlySpend: monthlySpend.toFixed(2)
    });
  };

  const closeSummary = () => {
    setSummaryData(null);
    setActiveTab('history');
  };

  function saveEdit(status) {
    updateItem({ ...editData, status, actualPrice: Number(editData.actualPrice) || 0 });
    purchaseDialog.current.close();
    setEditData(null);
    setPriceChanged(false);
  }

  const sortedItems = items.filter(item => item.status !== 'done').sort((a, b) => {

    const catIndexA = categories.findIndex(c => c.id === a.categoryId);
    const catIndexB = categories.findIndex(c => c.id === b.categoryId);
    return catIndexA - catIndexB;
  });

  return (
    <div className={`min-h-screen [overflow-wrap:anywhere] p-4 max-w-md mx-auto shadow-md border font-sans pb-24 print:bg-white print:p-0 relative ${darkMode ? 'bg-gray-900 text-white' : 'bg-slate-50 text-gray-900'}`}>
      
      {/* Toast Notification Popup */}
      {toastMsg && (
        <div className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 bg-gray-800 text-white px-6 py-3 rounded-full shadow-xl font-bold text-sm animate-bounce">
          {toastMsg}
        </div>
      )}

      <header className="border-b pb-3 mb-4 text-center">
        <h1 className="text-2xl font-bold text-blue-600">{t.appTitle}</h1>
      </header>
      
      {activeTab === 'input' && (
        <div className="space-y-6 print:hidden">
          <div className={`p-4 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
            <p className="text-center text-green-600 font-bold mb-3">{t.saveTag}</p>
            
            <form onSubmit={handleAddItem} className="space-y-4">
              <input type="text" placeholder={t.writePlaceholder} className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${baseInputClass}`} value={newItemName} onChange={(e) => setNewItemName(e.target.value)} />
              
              <details>
                <summary className="cursor-pointer text-sm font-medium mb-2">{label('Quantity & category (optional)', 'పరిమాణం, వర్గం (ఐచ్ఛికం)')}</summary>
              <div className={`flex flex-wrap gap-2 items-center p-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50'}`}>
                <label className="text-sm font-medium pl-1">{t.qtyLabel}</label>
                <input type="number" step="any" className={`w-16 p-2 border rounded-md focus:outline-none focus:ring-2 ${baseInputClass}`} value={newItemQty} onChange={(e) => setNewItemQty(e.target.value)} />
                <select className={`flex-1 p-2 border rounded-md focus:outline-none focus:ring-2 ${baseInputClass}`} value={newItemUnit} onChange={(e) => setNewItemUnit(e.target.value)}>
                  <option value="">(None)</option>
                  <optgroup label={t.unitSolid}><option value="g">g</option><option value="kg">kg</option></optgroup>
                  <optgroup label={t.unitLiquid}><option value="ml">ml</option><option value="l">L</option></optgroup>
                </select>
              </div>
              
              <div className={`flex flex-wrap gap-2 items-center p-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50'}`}>
                 <label className="w-full text-sm font-medium pl-1">{t.categoryLabel}</label>
                 <select className={`flex-1 p-2 border rounded-md focus:outline-none focus:ring-2 ${baseInputClass}`} value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)}>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                 </select>
              </div>

              </details>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg">{t.addBtn}</button>
            </form>
          </div>

          <div className={`p-4 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              className="hidden" 
            />

            <button 
              onClick={handleScanClick}
              disabled={isScanning}
              className={`w-full font-bold py-3 px-4 rounded-lg border-2 border-dashed mb-4 flex items-center justify-center gap-2 transition ${isScanning ? 'bg-blue-100 text-blue-600 border-blue-300' : (darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-200 border-gray-500' : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300')}`}
            >
              {isScanning ? t.scanningBtn : t.scanBtn}
            </button>

            <label className="block text-sm font-bold mb-2">{t.bulkTitle}</label>
            <textarea className={`w-full h-32 p-2 border rounded-lg text-sm focus:outline-none focus:ring-2 ${baseInputClass}`} placeholder="Paste list or scan a PRINTED receipt..." value={rawInput} onChange={(e) => setRawInput(e.target.value)} />
            <p className="text-xs text-gray-500 mt-1 italic">{t.clearHint}</p>
            <button onClick={handleParseList} className="w-full bg-gray-800 hover:bg-gray-900 text-white font-bold py-2 rounded-lg mt-3">{label('Add these items', 'ఈ వస్తువులు జోడించు')}</button>
          </div>
          {(draft.length > 0 || target === 'draft') && <section className="space-y-3 border p-4 rounded-xl">
            <h2 className="font-bold">{label('Template draft', 'టెంప్లేట్ ముసాయిదా')} ({draft.length})</h2>
            {draft.map(item => <div key={item.id} className="flex justify-between">{item.name} {item.quantity}
              <button aria-label={'Remove ' + item.name} onClick={() => write(current => ({ draft: current.draft.filter(row => row.id !== item.id) }))}>×</button></div>)}
            <input className={baseInputClass + ' border rounded p-2 w-full'} placeholder={label('Template name', 'టెంప్లేట్ పేరు')} value={templateName} onChange={e => setTemplateName(e.target.value)} />
            <button className="bg-green-700 text-white p-2 rounded disabled:opacity-50" disabled={!draft.length || !templateName.trim()}
              onClick={() => saveTemplate(draft, templateName, true)}>{t.saveTemplateBtn}</button>
          </section>}
        </div>
      )}

      {activeTab === 'templates' && <section className="space-y-3">
        <h2 className="text-xl font-bold">{t.templatesTitle}</h2>
        <button className="text-blue-600 font-bold" onClick={() => openEntry('draft')}>{label('New template', 'కొత్త టెంప్లేట్')}</button>
        {templates.map(row => <article key={row.id} className="border rounded-xl p-4 space-y-2">
          <h3 className="font-bold">{row.name}</h3><p>{row.list.map(item => item.name).join(', ')}</p>
          <div className="flex gap-4"><button className="text-blue-600" onClick={() => createList(row.name, row.list)}>{label('Use template', 'టెంప్లేట్ ఉపయోగించు')}</button>
          <button onClick={() => openEntry('template:' + row.id)}>{t.addBtn}</button></div>
        </article>)}
      </section>}
      {activeTab === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 items-center print:hidden">
            <select aria-label={t.tabList} className={baseInputClass + ' border rounded p-2 max-w-full'} value={list.id}
              onChange={e => field('selectedList')(e.target.value)}>{lists.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select>
            <button onClick={() => createList(prompt(label('Custom list name', 'జాబితా పేరు')))}>{label('New list', 'కొత్త జాబితా')}</button>
            <button className="text-blue-600 font-bold" onClick={() => openEntry('list')}>+ {t.addBtn}</button>
          </div>
          <div className={`p-3 rounded-xl shadow-sm border print:border-none print:shadow-none print:mb-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
            <input type="text" placeholder={t.storeNamePlaceholder} className={`w-full p-2 border-b font-bold focus:outline-none print:border-none print:p-0 print:text-xl ${darkMode ? 'bg-gray-800 text-white border-gray-600' : 'bg-white text-black'}`} value={storeName} onChange={(e) => setStoreName(e.target.value)} />
            <input type="text" placeholder={t.locationPlaceholder} className={`w-full p-2 mt-2 border-b font-bold focus:outline-none print:border-none print:p-0 print:text-xl ${darkMode ? 'bg-gray-800 text-white border-gray-600' : 'bg-white text-black'}`} value={locationName} onChange={(e) => setLocationName(e.target.value)} />
            {/* NEW: Budget Input */}
            <input type="number" placeholder={t.budgetPlaceholder} className={`w-full p-2 mt-2 border-b font-bold text-green-600 focus:outline-none print:hidden ${darkMode ? 'bg-gray-800 border-gray-600' : 'bg-white'}`} value={tripBudget} onChange={(e) => setTripBudget(e.target.value)} />
          </div>
          
          <div aria-live="polite" className="rounded-xl bg-blue-900 text-white p-4 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span>{label('List total', 'జాబితా మొత్తం')}</span>
              <span className="text-2xl">{currency}{listTotal.toFixed(2)}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span>{t.totalSpent}</span>
              <span className={tripBudget && spent > Number(tripBudget) ? 'bg-red-700 px-1' : ''}>
                {currency}{spent.toFixed(2)} {tripBudget && <span>/ {currency}{tripBudget}</span>}
              </span>
            </div>
          </div>
          <div className={`rounded-xl border shadow-sm overflow-hidden print:border-none print:shadow-none ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
            {sortedItems.length === 0 && <p className="text-center text-gray-500 my-10">{t.emptyList}</p>}
            
            {sortedItems.map((item, index) => {
              const showHeader = index === 0 || sortedItems[index - 1].categoryId !== item.categoryId;
              return (
                <React.Fragment key={item.id}>
                  {showHeader && <div className={`text-xs font-bold px-3 py-1 ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>{categories.find(c => c.id === item.categoryId)?.name}</div>}
                  <div onClick={() => { setPriceChanged(false); setEditData({...item}); }} className={`p-3 border-b cursor-pointer flex flex-wrap gap-x-3 gap-y-2 justify-between items-center ${darkMode ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-yellow-100 border-yellow-200 hover:bg-yellow-50'}`}>
                    
                    {/* LEFT SIDE: Number, Icon, Name, Search, and Quantity */}
                    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-gray-500">{index + 1}.</span>
                      <span className="text-2xl">{getSmartIcon(item.name)}</span>
                      
                      <div className="min-w-0 flex-1">
                        {/* --- TRANSLATION LOOKUP START --- */}
                        <div className="flex items-center gap-2">
                          <div className={darkMode ? 'text-gray-100' : 'text-gray-900'}>{item.name}</div>
                          <a 
                            href={`https://www.google.com/search?q=${encodeURIComponent(item.name + (lang === 'en' ? ' in Telugu' : ' in English'))}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-500 text-xs hover:bg-blue-100 p-1 rounded-full transition-colors"
                            onClick={(e) => e.stopPropagation()} 
                          >
                            🔍
                          </a>
                        </div>
                        {/* --- TRANSLATION LOOKUP END --- */}
                        <span className="text-xs text-blue-500 font-semibold">{item.quantity} {item.isBogo && <span className="bg-red-600 text-white px-1.5 py-0.5 ml-2 rounded text-[10px] uppercase font-bold">{t.bogoBadge}</span>}</span>
                      </div>
                    </div>

                    <select aria-label={t.categoryLabel + ' ' + item.name}
                      className={baseInputClass + ' w-full border text-sm p-2 rounded-lg print:hidden'}
                      value={item.categoryId ?? 'cat_uncategorized'}
                      onClick={e => e.stopPropagation()}
                      onChange={e => {
                        const categoryId = e.target.value;
                        updateList(row => ({ items: row.items.map(i => i.id === item.id ? { ...i, categoryId } : i) }));
                      }}>
                      {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                      <button className="print:hidden text-xs font-bold text-blue-600" onClick={e => {
                        e.stopPropagation(); updateItem({ ...item, status: 'done' });
                      }}>{label('Purchased', 'కొన్నాను')}</button>
                      <span className="font-bold">{currency}{item.actualPrice.toFixed(2)}</span>
                      <button onClick={(e) => { e.stopPropagation(); setItems(items.filter(i => i.id !== item.id)); }} className="text-red-500 hover:text-red-700 font-bold ml-1 px-2 py-1 rounded">❌</button>
                    </div>

                  </div>
                </React.Fragment>
              )
            })}
          </div>

          {purchased.length > 0 && <details className="border rounded-xl p-3">
            <summary className="font-bold cursor-pointer">{label('Purchased', 'కొన్నవి')} ({purchased.length}) · {currency}{spent.toFixed(2)}</summary>
            {purchased.map(item => <div key={item.id} className="flex flex-wrap justify-between items-center gap-2 border-t mt-2 pt-2">
              <button className="text-left" onClick={() => { setPriceChanged(false); setEditData({ ...item }); }}>
                {item.name} · {item.quantity} · {currency}{item.actualPrice.toFixed(2)}
              </button>
              <button className="text-blue-500 font-bold" onClick={() => updateItem({ ...item, status: 'pending' })}>
                {label('Restore', 'పునరుద్ధరించు')}
              </button>
              <button aria-label={'Delete ' + item.name} onClick={() => setItems(items.filter(i => i.id !== item.id))}>❌</button>
            </div>)}
          </details>}

          {/* --- PERCENTAGE CALCULATOR START --- */}
          <div className={`p-4 rounded-xl shadow-sm border mt-4 print:hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
            <h3 className="text-sm font-bold text-blue-600 mb-3">🧮 Quick Discount Calculator</h3>
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
              <input 
                type="number" 
                placeholder="Price" 
                className={`flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 text-sm ${baseInputClass}`}
                value={calcAmount}
                onChange={(e) => setCalcAmount(e.target.value)}
              />
              <span className="font-bold text-gray-400">x</span>
              <input 
                type="number" 
                placeholder="%" 
                className={`w-full p-2 border rounded-lg focus:outline-none focus:ring-2 text-sm ${baseInputClass}`}
                value={calcPercent}
                onChange={(e) => setCalcPercent(e.target.value)}
              />
              <div className={`col-span-3 min-w-0 flex flex-wrap justify-between gap-x-2 p-2 border rounded-lg text-sm font-bold ${darkMode ? 'bg-gray-700 border-gray-600 text-green-400' : 'bg-gray-50 text-green-700'}`}>
                <span>{label('Discount', 'తగ్గింపు')}</span>
                {calcAmount && calcPercent ? (parseFloat(calcAmount) * (parseFloat(calcPercent) / 100)).toFixed(2) : '0.00'}
              </div>
            </div>
            
            {calcAmount && calcPercent && (
               <div className="text-xs text-gray-500 mt-3 text-right">
                 Final Price after discount: <span className="font-bold text-lg text-green-600 ml-1">{currency}{(parseFloat(calcAmount) - (parseFloat(calcAmount) * (parseFloat(calcPercent) / 100))).toFixed(2)}</span>
               </div>
            )}
          </div>
          {/* --- PERCENTAGE CALCULATOR END --- */}

          <button onClick={handleEndShopping} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg shadow-md mt-4 print:hidden">{t.endShoppingBtn}</button>

          <div className="grid grid-cols-3 gap-2 mt-4 print:hidden">
            <button onClick={handleNativeShare} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-3 rounded-lg">{t.shareNativeBtn}</button>
            <button onClick={handlePrintPDF} className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-3 rounded-lg">{t.sharePdfBtn}</button>
            <button onClick={() => {
              const name = prompt("Enter template name:");
              saveTemplate(items, name);
            }} className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-3 rounded-lg">{t.saveTemplateBtn}</button>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4 pb-10">
          <h2 className="text-xl font-bold text-blue-600 mb-4">{t.tabHistory}</h2>
          {history.length === 0 ? (
            <p className="text-center text-gray-500 my-10">{t.emptyList}</p>
          ) : (
            history.slice().reverse().map(h => (
              <div key={h.id} className={`p-4 rounded-xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
                <div className="flex justify-between items-center border-b pb-2 mb-3">
                  <span className="font-bold text-lg">{h.date}</span>
                  <span className="font-bold text-green-600 text-lg">{currency}{h.total}</span>
                </div>
                <div className="space-y-1 text-sm">
                  <p>🏪 <span className="font-semibold">Store:</span> {h.store}</p>
                  <p>📍 <span className="font-semibold">Location:</span> {h.location}</p>
                  <p>⏱️ <span className="font-semibold">Duration:</span> {h.duration}</p>
                  <p>🛍️ <span className="font-semibold">Items:</span> {h.itemCount}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-4 print:hidden pb-10">
          
          <div className={`p-5 rounded-xl border shadow-sm space-y-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
            <h3 className="font-bold text-blue-600 mb-2">App Preferences</h3>
            <div className="flex justify-between items-center">
              <label className="font-medium">{t.selectLang}</label>
              <select value={lang} onChange={(e) => setLang(e.target.value)} className={`p-2 border rounded-lg focus:outline-none focus:ring-2 ${baseInputClass}`}>
                <option value="en">English</option>
                <option value="te">తెలుగు</option>
              </select>
            </div>
            <div className="flex justify-between items-center">
              <label className="font-medium">{t.currencyLabel}</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={`p-2 border rounded-lg focus:outline-none focus:ring-2 ${baseInputClass}`}>
                <option value="₹">₹ (INR)</option>
                <option value="$">$ (USD)</option>
                <option value="€">€ (EUR)</option>
                <option value="£">£ (GBP)</option>
              </select>
            </div>
            <div className="flex justify-between items-center">
              <label className="font-medium">{t.darkModeLabel}</label>
              <input type="checkbox" className="w-5 h-5 cursor-pointer" checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} />
            </div>
            <div className="flex justify-between items-center">
              <label className="font-medium">{t.notificationsLabel}</label>
              <input type="checkbox" className="w-5 h-5 cursor-pointer" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />
            </div>
          </div>

          <div className={`p-5 rounded-xl border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
             <h3 className="font-bold text-blue-600 mb-3">{t.catMgmtTitle}</h3>
             <div className="space-y-2 mb-4">
                {categories.map((cat, idx) => (
                  <div key={cat.id} className={`text-sm p-2 border rounded ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-gray-50 text-gray-900'}`}>
                    <span className="text-gray-400 font-bold mr-2">{idx + 1}.</span> {cat.name}
                  </div>
                ))}
             </div>
             <div className="flex flex-wrap gap-2">
                <input type="text" className={`grow basis-40 p-2 border rounded-lg text-sm focus:outline-none focus:ring-2 ${baseInputClass}`} placeholder="New category name" value={newCatInput} onChange={(e) => setNewCatInput(e.target.value)}/>
                <button onClick={handleAddCategory} className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg">{t.addCatBtn}</button>
             </div>
          </div>

          <div className={`p-5 rounded-xl border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
            <h3 className="font-bold text-blue-600 mb-3">{t.dataMgmtTitle}</h3>
            
            {localOnly ? (
              <p role="status">{label('Saved in this browser only. Clearing site data removes these lists.', 'ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ అవుతుంది. సైట్ డేటా తొలగిస్తే జాబితాలు పోతాయి.')}</p>
            ) : (
              <>
            <p role="status" className="text-sm mb-2">{syncStatus === 'saved' ? label('Cloud connected', 'క్లౌడ్ కనెక్ట్ అయింది') :
              syncStatus === 'conflict' ? label('Another device saved changes. Keep this version separately or restore the cloud version.', 'వేరే పరికరంలో మార్పులు ఉన్నాయి. ఈ కాపీని విడిగా ఉంచండి లేదా క్లౌడ్ కాపీని పొందండి.') :
              syncStatus === 'offline' ? label('Saved on this device. Cloud unavailable. Will retry.', 'ఈ పరికరంలో సేవ్ అయింది. క్లౌడ్ కోసం మళ్లీ ప్రయత్నిస్తాం.') : label('Sync pending', 'సింక్ పెండింగ్')}</p>
            {syncStatus === 'conflict' && <button onClick={keepSeparateCopy}>{label('Keep separate copy', 'విడిగా సేవ్ చేయి')}</button>}
            <div className="flex flex-wrap gap-3 mb-4">
              <button onClick={() => prompt(label('Private recovery key — keep it safe', 'ప్రైవేట్ రికవరీ కీ'), recoveryKey())}>{label('Show recovery key', 'రికవరీ కీ చూడండి')}</button>
              <button onClick={async () => {
                const key = prompt(label('Enter recovery key to open its cloud copy on this device', 'క్లౌడ్ కాపీ కోసం రికవరీ కీ ఇవ్వండి'))?.trim();
                if (!key || !confirm(label('Replace the current view with this cloud copy?', 'ఈ పరికరంలో క్లౌడ్ కాపీ తెరవాలా?'))) return;
                try { await restore(key); setTarget('draft'); } catch { alert(label('Could not restore. Check your key and connection.', 'రికవరీ కీ మరియు కనెక్షన్ తనిఖీ చేయండి.')); }
              }}>{label('Restore from cloud', 'క్లౌడ్ నుండి పొందండి')}</button>
            </div>
            <div className="flex gap-2">
              <button className={`flex-1 py-2 rounded-lg border text-sm font-bold ${darkMode ? 'border-gray-600 hover:bg-gray-700 text-white' : 'hover:bg-gray-100 text-black'}`} onClick={() => alert("JSON Export copied to clipboard!")}>{t.exportBtn}</button>
              <button className={`flex-1 py-2 rounded-lg border text-sm font-bold ${darkMode ? 'border-gray-600 hover:bg-gray-700 text-white' : 'hover:bg-gray-100 text-black'}`} onClick={() => alert("Select a JSON file to import (Mockup)")}>{t.importBtn}</button>
            </div>
              </>
            )}
          </div>

          <div className="text-center space-y-1 opacity-60 text-sm pt-4">
            <p className="font-bold">{t.version}</p>
            <p className="underline cursor-pointer hover:text-blue-500">{t.contactDev}</p>
            <p className="font-semibold text-blue-600 mt-2">{t.devId}</p>
            <p>© 2026 SaveKart Application</p>
          </div>

        </div>
      )}

      <nav aria-label={label('Main navigation', 'ప్రధాన మెనూ')} lang={lang}
        className={`fixed inset-x-0 bottom-0 z-40 mx-auto grid w-full max-w-md grid-cols-5 border-t pb-[env(safe-area-inset-bottom)] shadow-[0_-3px_14px_rgba(15,23,42,0.08)] print:hidden ${darkMode ? 'border-slate-700 bg-gray-900' : 'border-slate-200 bg-white'}`}>
        {navigation.map(({ tab, en, te, icon }) => {
          const selected = activeTab === tab;
          const colors = selected
            ? (darkMode ? 'text-blue-300' : 'text-blue-700')
            : (darkMode ? 'text-slate-300' : 'text-slate-600');
          return (
            <button key={tab} type="button" aria-current={selected ? 'page' : undefined}
              onClick={() => tab === 'input' ? openEntry('list') : setActiveTab(tab)}
              className={`flex min-h-16 min-w-0 flex-col items-center justify-center gap-0.5 py-1 text-center focus-visible:outline-2 focus-visible:outline-offset-[-3px] ${colors}`}>
              <span className={`grid h-7 w-11 place-items-center rounded-full ${selected ? (darkMode ? 'bg-blue-950' : 'bg-blue-50') : ''}`}>
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
              </span>
              <span className={`text-[0.75rem] leading-5 ${selected ? 'font-bold' : 'font-medium'}`}>{label(en, te)}</span>
            </button>
          );
        })}
      </nav>

      <dialog ref={destinationDialog} className={dialogClass} aria-labelledby="save-to" onCancel={() => setEntry(null)}>
        <h2 id="save-to" className="text-lg font-bold">{label('Where should this go?', 'ఎక్కడ సేవ్ చేయాలి?')}</h2>
        {entry && <p className="text-sm [overflow-wrap:anywhere]">{entry.added.map(i => i.name).join(', ')}</p>}
        <h3 className="font-bold text-blue-500">{t.tabList}</h3>
        {lists.map(row => <button key={row.id} className={optionClass} onClick={() => saveEntry(row.id)}>
          {row.name}{row.id === list.id && target === 'list' ? ' ✓' : ''}
        </button>)}
        <button className={optionClass} onClick={() => saveEntry('new-list')}>+ {label('New list', 'కొత్త జాబితా')}</button>
        <h3 className="font-bold text-blue-500">{t.templatesTitle}</h3>
        {templates.map(row => <button key={row.id} className={optionClass} onClick={() => saveEntry('template:' + row.id)}>
          {row.name}{target === 'template:' + row.id ? ' ✓' : ''}
        </button>)}
        <button className={optionClass} onClick={() => saveEntry('new-template')}>+ {label('New template', 'కొత్త టెంప్లేట్')}</button>
        <button className={optionClass} onClick={() => saveEntry('draft')}>{label('Template draft', 'టెంప్లేట్ ముసాయిదా')}</button>
        <button className="w-full py-2" onClick={() => { destinationDialog.current.close(); setEntry(null); }}>{t.cancelBtn}</button>
      </dialog>
      <dialog ref={purchaseDialog} className={dialogClass} aria-labelledby="purchase-title">
        <h2 id="purchase-title" className="font-bold text-lg">{label('Mark as purchased?', 'కొన్నట్లు గుర్తించాలా?')}</h2>
        <p className="[overflow-wrap:anywhere]">{editData?.name} · {currency}{editData?.actualPrice}</p>
        <button className="w-full rounded-lg p-3 bg-green-700 text-white" onClick={() => saveEdit('done')}>{label('Yes, purchased', 'అవును, కొన్నాను')}</button>
        <button className={optionClass} onClick={() => saveEdit('pending')}>{label('No, keep on list', 'లేదు, జాబితాలో ఉంచు')}</button>
        <button className="w-full py-2" onClick={() => purchaseDialog.current.close()}>{t.cancelBtn}</button>
      </dialog>

      {editData !== null && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 print:hidden">
          <form onSubmit={(e) => { 
            e.preventDefault();
            
            if (priceChanged && editData.actualPrice !== '' && editData.status !== 'done') {
              purchaseDialog.current.showModal();
            } else saveEdit(editData.status); 
          }} className={`max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 rounded-xl w-full max-w-xs space-y-4 border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white text-gray-800'}`}>
            
            <h3 className="font-bold text-lg text-center">{t.pricePrompt}</h3>
            
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Item Name</label>
              <input type="text" className={`w-full p-2 border rounded-lg focus:outline-none focus:ring-2 ${baseInputClass}`} value={editData.name} onChange={(e) => setEditData({...editData, name: e.target.value})} />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Quantity</label>
              <input type="text" className={`w-full p-2 border rounded-lg focus:outline-none focus:ring-2 ${baseInputClass}`} value={editData.quantity} onChange={(e) => setEditData({...editData, quantity: e.target.value})} />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Price ({currency})</label>
              <input type="number" min="0" step="any" autoFocus className={`w-full p-3 border rounded-lg text-xl text-center focus:outline-none focus:ring-2 ${baseInputClass}`} value={editData.actualPrice || ''} onChange={e => { setPriceChanged(true); setEditData({ ...editData, actualPrice: e.target.value }); }} />
            </div>
            
            <div className={`flex items-center gap-2 p-3 rounded-lg border justify-center ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-red-50 border-red-100'}`}>
              <input 
                type="checkbox" 
                className="w-5 h-5 text-red-600 rounded cursor-pointer"
                checked={editData.isBogo || false} 
                onChange={(e) => setEditData({...editData, isBogo: e.target.checked})} 
              /> 
              <label className={`text-sm font-bold ${darkMode ? 'text-red-400' : 'text-red-700'}`}>{t.bogoLabel}</label>
            </div>
            
            <div className="flex justify-between gap-3 pt-2">
               <button type="button" onClick={() => setEditData(null)} className={`flex-1 py-2 border rounded-lg font-bold transition-colors ${darkMode ? 'text-gray-300 border-gray-600 hover:bg-gray-700' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}>{t.cancelBtn}</button>
               <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition-colors">{t.saveBtn}</button>
            </div>

          </form>
        </div>
      )}

      {/* NEW: Trip Summary Modal */}
      {summaryData !== null && (
         <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className={`max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 rounded-2xl w-full max-w-sm space-y-5 text-center shadow-2xl border-4 border-green-500 ${darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`}>
               <div className="text-5xl">🎊</div>
               <h2 className="text-2xl font-bold text-green-500">{t.tripSummaryTitle}</h2>
               
               <div className={`p-4 rounded-xl space-y-2 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className="flex justify-between">
                     <span className="font-semibold text-gray-500">{t.durationLabel}</span>
                     <span className="font-bold">{summaryData.duration}</span>
                  </div>
                  <div className="flex justify-between">
                     <span className="font-semibold text-gray-500">{t.totalSpent}</span>
                     <span className="font-bold text-green-600">{currency}{summaryData.total}</span>
                  </div>
                  <hr className="my-2 border-gray-300" />
                  <div className="flex justify-between text-sm">
                     <span className="font-semibold text-gray-500">{t.thisMonthSpend}</span>
                     <span className="font-bold">{currency}{summaryData.monthlySpend}</span>
                  </div>
               </div>

               <button onClick={closeSummary} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg text-lg shadow-lg">
                  {t.closeBtn}
               </button>
            </div>
         </div>
      )}
    </div>
  );
}
