const API_URL = 'https://01yessenov.yu.edu.kz/api/graphql-engine/v1/graphql';

const runQuery = async (queryStr) => {
  const token = localStorage.getItem('oy_session_token');
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ query: queryStr })
  });
  
  const data = await response.json();
  if (data.errors) {
    const errorMsg = data.errors[0].message;
    if (errorMsg.toLowerCase().includes('jwt') || data.errors[0].extensions?.code === 'invalid-jwt') {
      if (typeof triggerLogout === 'function') triggerLogout();
    }
    throw new Error(errorMsg);
  }
  return data.data;
};

const getProfile = async () => {
  const res = await runQuery(`{ user { id login firstName lastName email campus } }`);
  return res.user?.[0] || null;
};

const getXP = async (userId) => {
  const res = await runQuery(`{ transaction(limit: 2000, where: { type: { _eq: "xp" }, userId: { _eq: ${userId} } }, order_by: { createdAt: asc }) { amount createdAt path } }`);
  return res.transaction || [];
};

const getTasks = async (userId) => {
  const res = await runQuery(`{ progress(limit: 2000, where: { userId: { _eq: ${userId} } }, order_by: { createdAt: desc }) { grade createdAt path object { name } } }`);
  return res.progress || [];
};

const getAudits = async (userId) => {
  const res = await runQuery(`{ transaction(limit: 2000, where: { type: { _in: ["up","down"] }, userId: { _eq: ${userId} } }) { type amount } }`);
  return res.transaction || [];
};

const getSkillsList = async (userId) => {
  const res = await runQuery(`{ transaction(limit: 2000, where: { type: { _like: "skill_%" }, userId: { _eq: ${userId} } }) { type amount } }`);
  const skillDict = {};
  
  (res.transaction || []).forEach(item => {
    const sName = item.type.replace('skill_', '');
    if (!skillDict[sName] || item.amount > skillDict[sName]) {
      skillDict[sName] = item.amount;
    }
  });

  return Object.keys(skillDict).map(k => ({ name: k, level: skillDict[k] }));
};

window.fetchAppState = async (uid) => {
  const [userData, xpData, tasksData, auditsData, skillsData] = await Promise.all([
    getProfile(), getXP(uid), getTasks(uid), getAudits(uid), getSkillsList(uid)
  ]);
  if (userData) userData.skills = skillsData;
  return { user: userData, xp: xpData, tasks: tasksData, audits: auditsData };
};