
    <?php if ($current_page !== 'signin.php' && $current_page !== 'signup.php' && $current_page !== 'dashboard.php'): ?>
    <footer class="bg-white border-t border-slate-200 pt-16 pb-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div class="space-y-4">
            <div class="flex items-center gap-2">
              <div class="p-1.5 bg-primary-600 rounded-md">
                <i data-lucide="graduation-cap" class="h-5 w-5 text-white"></i>
              </div>
              <span class="text-xl font-bold text-slate-900">Elevate</span>
            </div>
            <p class="text-slate-500 text-sm leading-relaxed">
              Empowering lifelong learners with world-class education. Start your journey today.
            </p>
          </div>

          <div>
            <h3 class="font-semibold text-slate-900 mb-4">Platform</h3>
            <ul class="space-y-3 text-sm text-slate-500">
              <li><a href="courses.php" class="hover:text-primary-600 transition-colors">Browse Courses</a></li>
              <li><a href="#" class="hover:text-primary-600 transition-colors">Mentorship</a></li>
            </ul>
          </div>

          <div>
            <h3 class="font-semibold text-slate-900 mb-4">Company</h3>
            <ul class="space-y-3 text-sm text-slate-500">
              <li><a href="about.php" class="hover:text-primary-600 transition-colors">About Us</a></li>
              <li><a href="#" class="hover:text-primary-600 transition-colors">Careers</a></li>
            </ul>
          </div>

          <div>
            <h3 class="font-semibold text-slate-900 mb-4">Legal</h3>
            <ul class="space-y-3 text-sm text-slate-500">
              <li><a href="#" class="hover:text-primary-600 transition-colors">Terms</a></li>
              <li><a href="#" class="hover:text-primary-600 transition-colors">Privacy</a></li>
            </ul>
          </div>
        </div>

        <div class="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p class="text-sm text-slate-500">© <?= date('Y') ?> Elevate Learning Inc. All rights reserved.</p>
        </div>
      </div>
    </footer>
    <?php endif; ?>

    <script src="assets/js/script.js"></script>
    <script>
      lucide.createIcons();
    </script>
  </body>
</html>
