/** vendored casu plug-in for wiki + docs: declares local facts only; casu declares policy/gates. generated 2026-12-20 from deploy-budget registry + repo listing (doctor debt batch); type is casu inference, correct it here if wrong. */
export default {
  "project": "wiki",
  "projects": [
    "wiki",
    "docs"
  ],
  "type": "content",
  "tier": "personal-canonical",
  "traits": [],
  "workpaths": [
    "doctor-core",
    "deploy-routes"
  ],
  "kb": [
    "deploy",
    "manifest",
    "vercel-exit"
  ],
  "doctorChecks": [
    "index",
    "docs",
    "tests",
    "plugin",
    "git-enrollment",
    "discord-git-logging"
  ],
  "locations": {
    "index": "index.md",
    "plugin": "casu-plugin.js",
    "readme": "README.md",
    "tests": "tests/"
  },
  "hosts": {
    "wiki": {
      "canonical": "wiki.casuconsulto.click",
      "preview": "wiki.preview.casuconsulto.click"
    },
    "docs": {
      "canonical": "docs.casuconsulto.click",
      "preview": "docs.preview.casuconsulto.click"
    }
  },
  "channels": [
    "preview"
  ],
  "preview_mode": "service",
  "rollback": "casu deploy rollback <project> preview (previous known-good, new token); canonical: switch back / previous bundle (casu kb rollback)"
};
