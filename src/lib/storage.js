const KEYS = {
  PURCHASES: 'gt_purchases',
  DCA_SNAPSHOTS: 'gt_dca_snapshots',
  SETTINGS: 'gt_settings',
  VN_GOLD_MANUAL: 'gt_vn_gold_manual',
};

export function load(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getPurchases() {
  return load(KEYS.PURCHASES) || [];
}

export function savePurchases(purchases) {
  save(KEYS.PURCHASES, purchases);
}

export function addPurchase(purchase) {
  const purchases = getPurchases();
  purchases.unshift({ ...purchase, id: Date.now().toString() });
  savePurchases(purchases);
  return purchases;
}

export function deletePurchase(id) {
  const purchases = getPurchases().filter(p => p.id !== id);
  savePurchases(purchases);
  return purchases;
}

export function getDCASnapshots() {
  return load(KEYS.DCA_SNAPSHOTS) || [];
}

export function saveDCASnapshot(snapshot) {
  const snapshots = getDCASnapshots();
  snapshots.unshift({ ...snapshot, id: Date.now().toString(), date: new Date().toISOString() });
  save(KEYS.DCA_SNAPSHOTS, snapshots);
  return snapshots;
}

export function deleteDCASnapshot(id) {
  const snapshots = getDCASnapshots().filter(s => s.id !== id);
  save(KEYS.DCA_SNAPSHOTS, snapshots);
  return snapshots;
}

export function exportAllData() {
  const data = {
    version: 1,
    exportDate: new Date().toISOString(),
    purchases: getPurchases(),
    dcaSnapshots: getDCASnapshots(),
    vnGoldManual: load(KEYS.VN_GOLD_MANUAL),
  };
  return JSON.stringify(data, null, 2);
}

export function importAllData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (data.purchases) save(KEYS.PURCHASES, data.purchases);
    if (data.dcaSnapshots) save(KEYS.DCA_SNAPSHOTS, data.dcaSnapshots);
    if (data.vnGoldManual) save(KEYS.VN_GOLD_MANUAL, data.vnGoldManual);
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export function getVNGoldManual() {
  return load(KEYS.VN_GOLD_MANUAL) || {};
}

export function saveVNGoldManual(data) {
  save(KEYS.VN_GOLD_MANUAL, data);
}

export { KEYS };
