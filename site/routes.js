// Keep the old fragment IDs usable by bookmarks, lessons and reader preferences.
function publicRoutes(patterns,profiles,courses){
  const routes=new Map([['home','/'],['learn','/courses/'],['start','/encyclopedia/'],['labs','/labs/'],
    ['resources','/resources/'],['kids','/kids/'],['school','/high-school/'],['classroom','/educators/'],
    ['agents','/agents/'],['patterns','/patterns/'],['emerging','/emerging-agents/'],['about','/about/']]);
  for(const p of patterns)routes.set(p.id,'/lessons/'+p.id+'/');
  for(const [n,c] of Object.entries(courses)){
    routes.set(n,'/courses/'+n+'/');
    for(const [id] of c.lessons)routes.set(id+'/'+n,'/courses/'+n+'/'+id+'/');
  }
  for(const id of Object.keys(profiles))routes.set('record/'+id,'/agents/'+id+'/');
  return routes;
}
