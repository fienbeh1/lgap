# Small Business Academy

A lightweight learning management system starter for students pursuing a Bachelor of Arts in small and medium-size business management. It includes a learner dashboard, a business-focused course catalog, lesson check-offs, and saved course progress.

## Run locally

Open `index.html` in a modern browser. No build step or dependencies are required. For local development, you can also serve the repository with any static file server, for example:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Use the demo

- Search or filter the catalog to find a course.
- Select **View course** to see its learning modules.
- Mark the next lesson complete to update your course and dashboard progress.
- Progress is saved in your browser using `localStorage`; clearing site data resets the demo.

The initial dashboard includes sample learner progress. This is a front-end demonstration and does not provide accounts, a server, or shared student records.
