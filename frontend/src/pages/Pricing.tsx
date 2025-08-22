import React, { useState } from 'react';
import { CheckIcon, StarIcon } from '@heroicons/react/24/solid';
import { ShieldCheckIcon, UsersIcon, AcademicCapIcon, RocketLaunchIcon } from '@heroicons/react/24/outline';

const Pricing: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('annually');
  const [planType, setPlanType] = useState<'individual' | 'business'>('business');

  const plans = [
    {
      name: 'Starter',
      monthlyPrice: 29,
      annualPrice: 19,
      description: 'Perfect for small institutions and individual instructors',
      features: [
        'Up to 100 students',
        'Up to 10 courses',
        '5GB storage',
        'Basic analytics',
        'Email support',
        'Standard integrations',
        'Mobile app access',
        'Basic reporting'
      ],
      popular: false,
      badge: null,
      cta: 'Start Free Trial',
      ctaSecondary: 'Learn More'
    },
    {
      name: 'Professional',
      monthlyPrice: 79,
      annualPrice: 59,
      description: 'Ideal for growing educational institutions',
      features: [
        'Up to 500 students',
        'Up to 50 courses',
        '25GB storage',
        'Advanced analytics',
        'Priority support',
        'Advanced integrations',
        'White-label options',
        'Custom branding',
        'Advanced reporting',
        'API access'
      ],
      popular: false,
      badge: null,
      cta: 'Start Free Trial',
      ctaSecondary: 'Learn More'
    },
    {
      name: 'Enterprise',
      monthlyPrice: 199,
      annualPrice: 149,
      description: 'Advanced features for large institutions',
      features: [
        'Unlimited students',
        'Unlimited courses',
        '100GB storage',
        'Enterprise analytics',
        '24/7 phone support',
        '1,500+ integrations',
        'Advanced security',
        'Custom domain',
        'SSO integration',
        'Advanced compliance',
        'Dedicated success manager',
        'Custom training'
      ],
      popular: true,
      badge: 'MOST POPULAR',
      cta: 'Start Free Trial',
      ctaSecondary: 'Learn More'
    },
    {
      name: 'Enterprise Plus',
      monthlyPrice: null,
      annualPrice: null,
      description: 'The ultimate LMS solution for enterprise needs',
      features: [
        'Everything in Enterprise, plus:',
        'Unlimited storage',
        'Advanced AI features',
        'Custom development',
        'On-premise option',
        'Advanced governance',
        'Multi-tenant support',
        'Custom integrations',
        'Dedicated infrastructure',
        'SLA guarantees'
      ],
      popular: false,
      badge: 'NEW PLAN',
      cta: 'Contact Sales',
      ctaSecondary: 'Learn More'
    }
  ];

  const getPrice = (plan: typeof plans[0]) => {
    if (plan.monthlyPrice === null) return 'Custom';
    
    const price = billingCycle === 'annually' ? plan.annualPrice : plan.monthlyPrice;
    return `$${price}`;
  };

  const getOriginalPrice = (plan: typeof plans[0]) => {
    if (plan.monthlyPrice === null) return null;
    
    if (billingCycle === 'annually') {
      return plan.monthlyPrice;
    }
    return null;
  };

  const getPricePer = (plan: typeof plans[0]) => {
    if (plan.monthlyPrice === null) return '';
    
    if (plan.name === 'Starter') {
      return billingCycle === 'annually' ? '/user/month' : '/user/month';
    }
    return billingCycle === 'annually' ? '/user/month' : '/user/month';
  };

  const getMinUsers = (plan: typeof plans[0]) => {
    if (plan.name === 'Starter') return 'minimum of 1 user';
    if (plan.name === 'Professional') return 'minimum of 5 users';
    if (plan.name === 'Enterprise') return 'minimum of 10 users';
    return '';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl">
              Choose the best plan for your institution
            </h1>
            <p className="mt-4 text-xl text-gray-600">
              Scale your educational platform with our flexible pricing options
            </p>
          </div>

          {/* Plan Type Toggle */}
          <div className="mt-8 flex justify-center">
            <div className="bg-gray-100 rounded-full p-1">
              <button
                onClick={() => setPlanType('individual')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                  planType === 'individual'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Individuals & Teams
              </button>
              <button
                onClick={() => setPlanType('business')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                  planType === 'business'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Business Plans
              </button>
            </div>
          </div>

          {/* Billing Toggle */}
          <div className="mt-8 flex justify-center items-center space-x-4">
            <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-gray-900' : 'text-gray-500'}`}>
              Monthly
            </span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annually' : 'monthly')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                billingCycle === 'annually' ? 'bg-green-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  billingCycle === 'annually' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm font-medium ${billingCycle === 'annually' ? 'text-green-600' : 'text-gray-500'}`}>
              Annually (Save 25%)
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Table */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {plans.map((plan, index) => (
            <div
              key={plan.name}
              className={`relative bg-white rounded-lg shadow-lg border-2 ${
                plan.popular ? 'border-blue-500' : 'border-gray-200'
              }`}
            >
              {/* Badge */}
              {plan.badge && (
                <div className={`absolute -top-3 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white ${
                  plan.badge === 'MOST POPULAR' ? 'bg-blue-500' : 'bg-purple-500'
                }`}>
                  {plan.badge}
                </div>
              )}

              <div className="p-8">
                {/* Plan Name */}
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>

                {/* Price */}
                <div className="mb-4">
                  {plan.monthlyPrice !== null ? (
                    <>
                      <div className="flex items-baseline">
                        <span className="text-4xl font-bold text-gray-900">{getPrice(plan)}</span>
                        <span className="ml-1 text-lg text-gray-600">{getPricePer(plan)}</span>
                      </div>
                      {getOriginalPrice(plan) && (
                        <div className="flex items-center mt-1">
                          <span className="text-lg text-gray-500 line-through">${getOriginalPrice(plan)}</span>
                          <span className="ml-2 text-sm text-gray-600">{getMinUsers(plan)}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-3xl font-bold text-gray-900">Custom</div>
                  )}
                </div>

                {/* Description */}
                <p className="text-gray-600 mb-6">{plan.description}</p>

                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Buttons */}
                <div className="space-y-3">
                  <button
                    className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                      plan.name === 'Enterprise Plus'
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {plan.cta}
                  </button>
                  <button className="w-full py-2 px-4 text-blue-600 hover:text-blue-700 font-medium transition-colors">
                    {plan.ctaSecondary}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Features Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Everything you need to succeed</h2>
            <p className="mt-4 text-xl text-gray-600">
              Powerful features included in every plan
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <ShieldCheckIcon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Enterprise Security</h3>
              <p className="text-gray-600">Bank-level security with SSO, 2FA, and compliance features</p>
            </div>

            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <UsersIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Scalable Infrastructure</h3>
              <p className="text-gray-600">Built to handle institutions of any size with 99.9% uptime</p>
            </div>

            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <AcademicCapIcon className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Advanced Analytics</h3>
              <p className="text-gray-600">Comprehensive insights into student performance and engagement</p>
            </div>

            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <RocketLaunchIcon className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">24/7 Support</h3>
              <p className="text-gray-600">Round-the-clock support from our dedicated team</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="bg-gray-50 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Can I change my plan at any time?
              </h3>
              <p className="text-gray-600">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any billing adjustments.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Is there a free trial available?
              </h3>
              <p className="text-gray-600">
                Yes, all plans come with a 14-day free trial. No credit card required to start your trial.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                What payment methods do you accept?
              </h3>
              <p className="text-gray-600">
                We accept all major credit cards, PayPal, and bank transfers for annual plans. Enterprise customers can also pay by invoice.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Do you offer custom pricing for large institutions?
              </h3>
              <p className="text-gray-600">
                Yes, we offer custom pricing for institutions with 1000+ users or special requirements. Contact our sales team for a custom quote.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to transform your institution?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of institutions already using TaTa University LMS
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Start Free Trial
            </button>
            <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
              Schedule Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
