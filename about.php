<?php
include 'includes/header.php';
?>

<div class="min-h-screen bg-slate-50">
      <!-- Header -->
      <div class="bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 class="text-4xl md:text-5xl font-bold text-slate-900 mb-6">About Elevate</h1>
          <p class="text-xl text-slate-600 max-w-3xl mx-auto">
            We are on a mission to democratize education and make high-quality learning accessible to everyone, everywhere.
          </p>
        </div>
      </div>

      <!-- Values -->
      <div class="py-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div class="bg-white p-8 rounded-2xl shadow-sm text-center">
                    <div class="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-6">
                        <i data-lucide="target" class="w-7 h-7"></i>
                    </div>
                    <h3 class="text-xl font-bold text-slate-900 mb-3">Our Mission</h3>
                    <p class="text-slate-600">To help people reach their full potential through accessible, affordable, and engaging online education.</p>
                </div>
                <div class="bg-white p-8 rounded-2xl shadow-sm text-center">
                    <div class="w-14 h-14 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mx-auto mb-6">
                        <i data-lucide="users" class="w-7 h-7"></i>
                    </div>
                    <h3 class="text-xl font-bold text-slate-900 mb-3">Community First</h3>
                    <p class="text-slate-600">We believe learning is better together. We foster a supportive community where students help students.</p>
                </div>
                <div class="bg-white p-8 rounded-2xl shadow-sm text-center">
                    <div class="w-14 h-14 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-6">
                        <i data-lucide="globe" class="w-7 h-7"></i>
                    </div>
                    <h3 class="text-xl font-bold text-slate-900 mb-3">Global Reach</h3>
                    <p class="text-slate-600">Breaking down geographical barriers to bring world-class instructors to learners in over 100 countries.</p>
                </div>
            </div>
        </div>
      </div>

      <!-- Team -->
      <div class="py-20 bg-white border-t border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-16">
            <h2 class="text-3xl font-bold text-slate-900 mb-4">Meet the Team</h2>
            <p class="text-slate-600">The passionate people behind the platform.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-10">
             <!-- Team Member 1 -->
             <div class="text-center group">
                <div class="relative w-48 h-48 mx-auto mb-6 rounded-full overflow-hidden shadow-lg border-4 border-slate-50 group-hover:border-primary-500 transition-colors duration-300">
                  <img src="https://picsum.photos/seed/ceo/300/300" alt="CEO" class="w-full h-full object-cover">
                </div>
                <h3 class="text-xl font-bold text-slate-900">Elena Rostova</h3>
                <p class="text-primary-600 font-medium mb-3">Founder & CEO</p>
                <p class="text-slate-500 text-sm">Former EdTech executive with a passion for democratizing education.</p>
              </div>
              
              <!-- Team Member 2 -->
              <div class="text-center group">
                <div class="relative w-48 h-48 mx-auto mb-6 rounded-full overflow-hidden shadow-lg border-4 border-slate-50 group-hover:border-primary-500 transition-colors duration-300">
                  <img src="https://picsum.photos/seed/cto/300/300" alt="Head of Content" class="w-full h-full object-cover">
                </div>
                <h3 class="text-xl font-bold text-slate-900">Markus Henderson</h3>
                <p class="text-primary-600 font-medium mb-3">Head of Content</p>
                <p class="text-slate-500 text-sm">Award-winning educator ensuring every course meets our high standards.</p>
              </div>

              <!-- Team Member 3 -->
              <div class="text-center group">
                <div class="relative w-48 h-48 mx-auto mb-6 rounded-full overflow-hidden shadow-lg border-4 border-slate-50 group-hover:border-primary-500 transition-colors duration-300">
                  <img src="https://picsum.photos/seed/lead/300/300" alt="Developer" class="w-full h-full object-cover">
                </div>
                <h3 class="text-xl font-bold text-slate-900">Priya Patel</h3>
                <p class="text-primary-600 font-medium mb-3">Lead Developer</p>
                <p class="text-slate-500 text-sm">Building the seamless platform experience you use every day.</p>
              </div>
          </div>
        </div>
      </div>
</div>

<?php include 'includes/footer.php'; ?>