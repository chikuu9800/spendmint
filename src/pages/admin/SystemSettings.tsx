import { useState } from 'react';
import { Layout } from '../../components/Layout';
import { Settings, Info } from 'lucide-react';

export function SystemSettings() {
  const [allowSingleFunding, setAllowSingleFunding] = useState(true);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600 mt-1">Manage system-wide configuration and behavior</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Settings size={20} className="text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Allow Single Accounts User Funding</h2>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 mb-4">
            <span className="font-medium text-gray-900">Enable Single User Funding</span>
            <button
              onClick={() => setAllowSingleFunding(!allowSingleFunding)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                allowSingleFunding ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  allowSingleFunding ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Info size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-medium mb-1">Allow single Accounts user to fund requests they approved</p>
                <p>When enabled, this allows the only Accounts user in the system to fund requests they approved. This is useful for small organizations with limited staff.</p>
              </div>
            </div>
          </div>

          <div className="mt-4 text-xs text-gray-500">
            Last updated: {new Date().toLocaleString()}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Info size={20} className="text-yellow-600" />
            <h2 className="text-lg font-semibold text-gray-900">Important Notes</h2>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Single Accounts User Funding</h3>
            <p className="text-sm text-gray-700">
              When enabled, this allows the only Accounts user in the system to fund requests they approved. This is useful for small organizations with limited staff. When disabled, Accounts users cannot fund requests they approved, requiring a different Accounts user for funding.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
