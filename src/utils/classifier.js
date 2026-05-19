export function classifyStudent(profile = {}) {
    const months = profile.monthsLeft || 12;
    const companies = profile.companies || [];
    const isService = companies.some(c => ["TCS","Infosys","Wipro","Cognizant","Capgemini","Accenture","HCL","Hexaware"].includes(c));
    const isProduct = companies.some(c => ["Google","Microsoft","Amazon","Meta","Apple","Adobe","Uber","Atlassian","Flipkart","Razorpay","CRED","Netflix"].includes(c));
    const level = profile.codingLevel || 1;
  
    if (months > 12 && level <= 2) return "FOUNDATION";
    if (months < 4) return "PLACEMENT_CRITICAL";
    if (isProduct && !isService) return "PRODUCT_ASPIRANT";
    if (isService && !isProduct) return "SERVICE_ASPIRANT";
    if (isProduct && isService) return "MIXED";
    return "GENERAL";
}

export function getStudentConfig(profile = {}) {
    const type = classifyStudent(profile);
    const lpa = profile.targetLPA || "6-12";
    const months = profile.monthsLeft || 12;
  
    const dsaLevelMap = {
      "3-6": { label: "Easy only", maxDiff: "easy", aptWeight: 0.6 },
      "6-12": { label: "Easy + Medium", maxDiff: "medium", aptWeight: 0.4 },
      "12-20": { label: "Medium", maxDiff: "medium", aptWeight: 0.2 },
      "20+": { label: "Medium + Hard", maxDiff: "hard", aptWeight: 0.1 },
    };
    const dsaConfig = dsaLevelMap[lpa] || dsaLevelMap["6-12"];
  
    const configs = {
      FOUNDATION: { label: "Foundation Builder", color: "#06b6d4", emoji: "🌱", focus: ["Coding basics","Python/Java fundamentals","Communication","Consistency habits","Basic projects"], dsaMax: "easy", aptitude: true, systemDesign: false, urgency: "low", message: "You have time — build strong fundamentals first. Don't rush into hard DSA." },
      PLACEMENT_CRITICAL: { label: "Placement Critical", color: "#ef4444", emoji: "🔥", focus: ["Company-specific patterns","Frequently asked questions","DSA survival topics","Aptitude speed","Mock interviews","Interview communication"], dsaMax: dsaConfig.maxDiff, aptitude: true, systemDesign: false, urgency: "high", message: "Less than 4 months! Focus only on high-ROI topics. No time to waste." },
      PRODUCT_ASPIRANT: { label: "Product Company Track", color: "#6366f1", emoji: "🚀", focus: ["Strong DSA","System Design","CS fundamentals","Problem solving","Project depth","Behavioral STAR"], dsaMax: "hard", aptitude: false, systemDesign: true, urgency: "medium", message: "Product companies test strong DSA & CS fundamentals. No separate aptitude round typically." },
      SERVICE_ASPIRANT: { label: "Service Company Track", color: "#10b981", emoji: "🏢", focus: ["Aptitude & reasoning","Verbal ability","Basic DSA","OOP concepts","Communication","Interview confidence"], dsaMax: "easy", aptitude: true, systemDesign: false, urgency: "medium", message: "Service companies focus heavily on aptitude, communication, and basic coding." },
      MIXED: { label: "Mixed Target", color: "#f59e0b", emoji: "⚡", focus: ["Medium DSA","Aptitude","Communication","Projects","CS basics"], dsaMax: dsaConfig.maxDiff, aptitude: true, systemDesign: false, urgency: "medium", message: "Targeting both service and product companies — balanced preparation needed." },
      GENERAL: { label: "General Placement", color: "#8b5cf6", emoji: "🎯", focus: ["DSA patterns","Aptitude","Projects","Communication","Resume building"], dsaMax: dsaConfig.maxDiff, aptitude: true, systemDesign: months > 8, urgency: "medium", message: "Balanced approach across coding, aptitude, and communication." },
    };
    return { ...configs[type], type, dsaConfig, months };
}
