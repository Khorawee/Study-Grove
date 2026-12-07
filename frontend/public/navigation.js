export const groups={
 Study:[['home','Home','home'],['planner','Daily Planner','planner'],['quests','Daily Quests','quests'],['focus','Focus Room','focus'],['books','Learning Library','book'],['ai-roadmap','AI Roadmap','tree'],['skills','Skill Tree','tree']],
 Workspace:[['archive','Knowledge Archive','archive'],['graph','Knowledge Graph','tree'],['projects','Project Workshop','project'],['journal','Journal & Notes','notes'],['cards','Flashcards','book']],
 Career:[['internships','Internship Hub','career'],['masters',"Master’s & Scholarship",'book'],['globe','University Globe','globe']],
 World:[['grove','My Grove','tree'],['room','My Room','home'],['collection','Collection','archive'],['achievements','Achievements','star'],['shop','Reward Shop','coin'],['memories','Memory Wall','notes'],['secret','Secret Library','book']],
 System:[['analytics','Analytics','chart'],['sound','Sound Mixer','sound'],['settings','Settings','settings']]
};
export const pages=Object.values(groups).flat().concat([['calendar','Desk Calendar','planner'],['tour','Library Walk','globe']]);
