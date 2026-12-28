// Link targets and public biographical details used by the site and the résumé.
export const profile = {
  name: 'Danial Hassan',
  role: 'Software & AI Engineer',
  email: 'danybusiness948@gmail.com',
  github: 'https://github.com/DanyVX',
  linkedin: 'https://www.linkedin.com/in/danialhassandev/',
  resume: './Danial-Hassan-CV.pdf',
}

// A line number refers to the Markdown source, not the rendered document.
// Keep ordinary links in preview mode and use the plain view for excerpts.
export const lineView=url=>url.replace(/\.md(?=#|$)/i,'.md?plain=1')
