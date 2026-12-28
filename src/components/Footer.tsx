/**
 * The brick wall every page stands on, and the ground below it. Pages are
 * prerendered, so the copyright year is the year of the last deploy.
 */
export function Footer() {
  return (
    <footer className="full-page:hidden">
      <div className="wall" />
      <div className="bg-blue-300 text-blue-900 dark:bg-blue-100 dark:text-blue-800">
        <p className="page-width py-6 text-sm">
          © {new Date().getFullYear()} Michal Bock. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
