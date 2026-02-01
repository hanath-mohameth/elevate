import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CreditCard, Lock, CheckCircle, ShieldCheck, ArrowLeft } from 'lucide-react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Course } from '../types';

const Payment: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  // Fetch course details
  useEffect(() => {
    const fetchCourse = async () => {
        if (!id) return;
        try {
            const docRef = doc(db, 'courses', id);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                setCourse({ id: docSnap.id, ...docSnap.data() } as Course);
            }
        } catch (err) {
            console.error(err);
        }
    };
    fetchCourse();
    window.scrollTo(0, 0);
  }, [id]);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !course) return;

    setIsProcessing(true);
    setError('');
    
    try {
        // Create Enrollment
        await addDoc(collection(db, 'enrollments'), {
            userId: currentUser.uid,
            courseId: course.id,
            enrolledAt: new Date().toISOString(),
            progress: 0
        });

        // Simulate API delay
        setTimeout(() => {
            setIsProcessing(false);
            setIsSuccess(true);
            setTimeout(() => {
                navigate('/dashboard');
            }, 3000);
        }, 1500);

    } catch (err) {
        console.error("Enrollment failed:", err);
        setError("Failed to process enrollment. Please try again.");
        setIsProcessing(false);
    }
  };

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Loading...</h2>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
        <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl shadow-xl text-center max-w-lg w-full border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 duration-300">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-green-600 dark:text-green-400 w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Payment Successful!</h2>
          <p className="text-slate-600 dark:text-slate-300 mb-8">
            You have successfully enrolled in <strong>{course.title}</strong>. Redirecting you to your dashboard...
          </p>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
             <div className="h-full bg-green-500 animate-[progress_3s_ease-in-out_forwards] w-0"></div>
          </div>
          <style>{`
            @keyframes progress {
              0% { width: 0%; }
              100% { width: 100%; }
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link to={`/course/${id}`} className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-8 transition-colors">
          <ArrowLeft size={20} />
          <span>Cancel and return to course</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Left Column: Payment Details */}
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">Checkout</h1>
            
            <form onSubmit={handlePayment} className="space-y-8">
              {/* Payment Method */}
              <section className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <CreditCard size={20} className="text-primary-600" />
                  Payment Method
                </h3>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <button type="button" className="flex items-center justify-center gap-2 p-4 border-2 border-primary-600 bg-primary-50 dark:bg-primary-900/10 rounded-xl text-primary-700 dark:text-primary-300 font-medium">
                    <CreditCard size={20} />
                    Card
                  </button>
                  <button type="button" className="flex items-center justify-center gap-2 p-4 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-400 font-medium transition-colors">
                    <span className="font-bold italic">PayPal</span>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Name on Card</label>
                    <input type="text" placeholder="John Doe" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Card Number</label>
                    <div className="relative">
                        <input type="text" placeholder="0000 0000 0000 0000" required className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Expiry Date</label>
                      <input type="text" placeholder="MM/YY" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">CVC</label>
                      <input type="text" placeholder="123" required className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none" />
                    </div>
                  </div>
                </div>
              </section>
              
              {error && <p className="text-red-500 text-sm">{error}</p>}

              {/* Security Note */}
              <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 p-4 rounded-xl">
                <Lock size={16} className="shrink-0" />
                <p>Your payment information is encrypted and secure. We do not store your card details.</p>
              </div>

              <button 
                type="submit" 
                disabled={isProcessing}
                className={`w-full py-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center gap-2 ${isProcessing ? 'opacity-70 cursor-wait' : ''}`}
              >
                {isProcessing ? (
                  <>Processing...</>
                ) : (
                  <>Pay {course.price}</>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
               <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Order Summary</h3>
               
               <div className="flex gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                  <img src={course.thumbnail} alt={course.title} className="w-24 h-16 object-cover rounded-lg" />
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white leading-tight mb-1">{course.title}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{course.instructor}</p>
                  </div>
               </div>

               <div className="space-y-3 text-sm mb-6">
                 <div className="flex justify-between text-slate-600 dark:text-slate-300">
                   <span>Original Price</span>
                   <span>{course.price}</span>
                 </div>
                 <div className="flex justify-between text-green-600 dark:text-green-400 font-medium">
                   <span>Discount</span>
                   <span>-$0.00</span>
                 </div>
                 <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-lg font-bold text-slate-900 dark:text-white">
                   <span>Total</span>
                   <span>{course.price}</span>
                 </div>
               </div>

               <div className="space-y-4">
                  <div className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <ShieldCheck size={18} className="text-primary-600 shrink-0 mt-0.5" />
                    <span>30-Day Money-Back Guarantee</span>
                  </div>
                  <div className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <CheckCircle size={18} className="text-primary-600 shrink-0 mt-0.5" />
                    <span>Full Lifetime Access</span>
                  </div>
                  <div className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                     <CheckCircle size={18} className="text-primary-600 shrink-0 mt-0.5" />
                     <span>Certificate of Completion</span>
                  </div>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Payment;