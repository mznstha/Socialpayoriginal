import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, 
  CreditCard, 
  Smartphone, 
  Globe, 
  ShieldCheck, 
  Check, 
  Landmark, 
  ChevronDown, 
  CheckCircle2, 
  AlertTriangle,
  Send,
  Zap,
  ArrowRight
} from 'lucide-react';
import { User } from '../types';

interface BalanceUploadProps {
  currentUser: User;
  onBalanceUpdated: (newBalance: number) => void;
  onTransactionCompleted: () => void;
  addToast: (text: string, type: 'success' | 'alert') => void;
}

interface PaymentField {
  key: string;
  label: string;
  placeholder: string;
  type: 'text' | 'number' | 'password';
}

interface DepositOption {
  id: string;
  type: 'bank' | 'card' | 'regional';
  name: string;
  description: string;
  supportedCountries: string[]; // Country codes e.g. ['USA', 'FRA', 'KOR', 'BRA', 'KEN']
  fee: string;
  speed: string;
  minAmountUsd: number;
  iconName: 'landmark' | 'credit' | 'mobile' | 'flash';
  fields: PaymentField[];
}

// Configured standard currencies for scaling demo
interface CountryConfig {
  code: string;
  name: string;
  flag: string;
  currencyCode: string;
  currencySymbol: string;
  usdRate: number; // How many of native currency per 1 USD
}

const COUNTRIES: CountryConfig[] = [
  { code: 'USA', name: 'United States', flag: '🇺🇸', currencyCode: 'USD', currencySymbol: '$', usdRate: 1.0 },
  { code: 'FRA', name: 'France / European Union', flag: '🇪🇺', currencyCode: 'EUR', currencySymbol: '€', usdRate: 0.92 },
  { code: 'KOR', name: 'South Korea', flag: '🇰🇷', currencyCode: 'KRW', currencySymbol: '₩', usdRate: 1380 },
  { code: 'BRA', name: 'Brazil', flag: '🇧🇷', currencyCode: 'BRL', currencySymbol: 'R$', usdRate: 5.15 },
  { code: 'KEN', name: 'Kenya', flag: '🇰🇪', currencyCode: 'KES', currencySymbol: 'KSh', usdRate: 130.0 },
  { code: 'NPL', name: 'Nepal', flag: '🇳🇵', currencyCode: 'NPR', currencySymbol: '₨', usdRate: 133.50 }
];

const DEPOSIT_OPTIONS: DepositOption[] = [
  // --- BANK TRANSFERS ---
  {
    id: 'usa_ach',
    type: 'bank',
    name: 'ACH Bank Wire',
    description: 'Direct checking account routing. Best for large sum ledger funding.',
    supportedCountries: ['USA'],
    fee: 'Free',
    speed: '1-3 Business Days',
    minAmountUsd: 10,
    iconName: 'landmark',
    fields: [
      { key: 'bankName', label: 'Bank Name', placeholder: 'e.g. Chase, Wells Fargo', type: 'text' },
      { key: 'routingNumber', label: '9-Digit Routing Number', placeholder: '021000021', type: 'text' },
      { key: 'accountNumber', label: 'Account Number', placeholder: '1234567890', type: 'password' }
    ]
  },
  {
    id: 'sepa_direct',
    type: 'bank',
    name: 'SEPA Instant Credit',
    description: 'Instant euro zone clearing. Direct IBAN transfer.',
    supportedCountries: ['FRA'],
    fee: '€0.10 flat rate',
    speed: 'Instant (under 10s)',
    minAmountUsd: 5,
    iconName: 'landmark',
    fields: [
      { key: 'iban', label: 'IBAN Code', placeholder: 'FR76 3000 1007 9000 1234 5678 901', type: 'text' },
      { key: 'bic', label: 'BIC (SWIFT)', placeholder: 'AGRIBIFRPPXXX', type: 'text' }
    ]
  },
  {
    id: 'kor_bank',
    type: 'bank',
    name: 'Direct Won Remittance',
    description: 'Virtual account settlement with Shinhan or Toss Bank.',
    supportedCountries: ['KOR'],
    fee: 'Free',
    speed: 'Instant',
    minAmountUsd: 1,
    iconName: 'landmark',
    fields: [
      { key: 'depositor', label: 'Depositor Name (실명)', placeholder: '홍길동', type: 'text' },
      { key: 'bank', label: 'Preferred Virtual Bank', placeholder: '신한은행 / 토스뱅크', type: 'text' }
    ]
  },
  // --- CARD & DIGITAL WALLETS ---
  {
    id: 'global_card',
    type: 'card',
    name: 'Visa/Mastercard Instant',
    description: 'Credit or debit card clearance. Worldwide secure deposit.',
    supportedCountries: ['USA', 'FRA', 'BRA', 'KEN'],
    fee: '2.5% processing fee',
    speed: 'Immediate',
    minAmountUsd: 10,
    iconName: 'credit',
    fields: [
      { key: 'cardholder', label: 'Cardholder Name', placeholder: 'Jane Doe', type: 'text' },
      { key: 'cardNumber', label: 'Card Number', placeholder: '4111 2222 3333 4444', type: 'text' },
      { key: 'expiry', label: 'Expiry Date', placeholder: 'MM/YY', type: 'text' },
      { key: 'cvv', label: 'CVV Secure Pin', placeholder: '123', type: 'password' }
    ]
  },
  {
    id: 'kor_cards',
    type: 'card',
    name: 'KB Kookmin / Hyundai Card',
    description: 'Korean major domestic card payments with app-card authentication.',
    supportedCountries: ['KOR'],
    fee: '1.2% processing fee',
    speed: 'Instant',
    minAmountUsd: 5,
    iconName: 'credit',
    fields: [
      { key: 'cardIssuer', label: 'Card Issuer', placeholder: 'KB국민 / 현대카드', type: 'text' },
      { key: 'pin2', label: 'Card Password (First 2 digits)', placeholder: '••', type: 'password' }
    ]
  },
  {
    id: 'apple_pay',
    type: 'card',
    name: 'Apple Pay / Google Pay',
    description: 'Instant mobile biometric authorization.',
    supportedCountries: ['USA', 'FRA'],
    fee: '1.5% clear rate',
    speed: 'Immediate',
    minAmountUsd: 5,
    iconName: 'mobile',
    fields: []
  },
  {
    id: 'kakaopay',
    type: 'card',
    name: 'KakaoPay / NaverPay',
    description: 'Korean top digital wallet quick biometrics integration.',
    supportedCountries: ['KOR'],
    fee: '1.5%',
    speed: 'Immediate',
    minAmountUsd: 2,
    iconName: 'mobile',
    fields: [
      { key: 'phone', label: 'Authorized Phone No.', placeholder: '010-1234-5678', type: 'text' }
    ]
  },
  // --- REGIONAL ALTERNATIVES ---
  {
    id: 'brazil_pix',
    type: 'regional',
    name: 'PIX Instant Settlement',
    description: 'Direct zero-fee instant QR-Code/Key transfers authorized by Central Bank of Brazil.',
    supportedCountries: ['BRA'],
    fee: 'Free (Central Bank standard)',
    speed: 'Instant (Real-time)',
    minAmountUsd: 1,
    iconName: 'flash',
    fields: [
      { key: 'cpf', label: 'CPF / CNPJ Number', placeholder: '123.456.789-00', type: 'text' }
    ]
  },
  {
    id: 'brazil_boleto',
    type: 'regional',
    name: 'Boleto Bancário',
    description: 'Voucher payment. Pay at any bank branch, ATM, or pharmacy agent.',
    supportedCountries: ['BRA'],
    fee: 'Free',
    speed: '1 Business Day',
    minAmountUsd: 5,
    iconName: 'landmark',
    fields: [
      { key: 'fullname', label: 'Full Registered Name', placeholder: 'Carlos Silva', type: 'text' }
    ]
  },
  {
    id: 'kenya_mpesa',
    type: 'regional',
    name: 'Safaricom M-Pesa Express',
    description: 'Instant mobile money STK push notification directly to your phone screen.',
    supportedCountries: ['KEN'],
    fee: 'KSh 15 clear flat fee',
    speed: 'Instant (under 5s)',
    minAmountUsd: 1,
    iconName: 'mobile',
    fields: [
      { key: 'mpesaNo', label: 'Registered M-Pesa Mobile Number', placeholder: '0712345678', type: 'text' }
    ]
  },
  {
    id: 'eu_sofort',
    type: 'regional',
    name: 'Sofort / Klarna banking',
    description: 'Direct online bank gateway secure routing for EU members.',
    supportedCountries: ['FRA'],
    fee: '0.9% fee',
    speed: 'Immediate',
    minAmountUsd: 10,
    iconName: 'landmark',
    fields: [
      { key: 'sofortBank', label: 'Direct Bank Name', placeholder: 'e.g. BNP Paribas, Société Générale', type: 'text' }
    ]
  },
  {
    id: 'venmo_bridge',
    type: 'regional',
    name: 'Venmo Custom Node Link',
    description: 'Instant direct balance sync over simulated peer ledger hooks.',
    supportedCountries: ['USA'],
    fee: '1.0% bridge fee',
    speed: 'Instant',
    minAmountUsd: 5,
    iconName: 'mobile',
    fields: [
      { key: 'handle', label: 'Venmo User Handle', placeholder: '@sarah-jenkins', type: 'text' }
    ]
  },
  {
    id: 'nepal_esewa',
    type: 'regional',
    name: 'eSewa Digital Wallet',
    description: 'Nepal\'s pioneer secure e-wallet. Authorize via simulated OTP validation.',
    supportedCountries: ['NPL'],
    fee: 'Free',
    speed: 'Instant (Real-time)',
    minAmountUsd: 1,
    iconName: 'flash',
    fields: [
      { key: 'esewaId', label: 'eSewa ID (Mobile Number)', placeholder: '98XXXXXXXX', type: 'text' },
      { key: 'mpin', label: 'eSewa MPIN (4-digit)', placeholder: '••••', type: 'password' }
    ]
  },
  {
    id: 'nepal_khalti',
    type: 'regional',
    name: 'Khalti Mobile Wallet',
    description: 'Secure instant mobile wallet settlement with OTP verification.',
    supportedCountries: ['NPL'],
    fee: '₨ 10 flat rate',
    speed: 'Instant',
    minAmountUsd: 1,
    iconName: 'mobile',
    fields: [
      { key: 'khaltiNumber', label: 'Khalti Number (Mobile)', placeholder: '98XXXXXXXX', type: 'text' },
      { key: 'khaltiPin', label: 'Khalti Transaction PIN (4-digit)', placeholder: '••••', type: 'password' },
      { key: 'otp', label: 'Simulated OTP Sim Code', placeholder: '123456', type: 'text' }
    ]
  },
  {
    id: 'nepal_bank',
    type: 'bank',
    name: 'Nepal Connected Banking',
    description: 'Direct central ledger link via NCHL IPS. Connect and load from any major Nepalese banking institution (e.g., Global IME Bank, Nabil Bank, NIMB).',
    supportedCountries: ['NPL'],
    fee: '₨ 15 flat rate',
    speed: 'Instant (Real-time)',
    minAmountUsd: 5,
    iconName: 'landmark',
    fields: [
      { key: 'bankName', label: 'Choose Nepalese Bank', placeholder: 'e.g. Global IME, Nabil Bank, NIMB', type: 'text' },
      { key: 'accountNumber', label: 'Account Number', placeholder: '012345678901', type: 'text' },
      { key: 'accountName', label: 'Account Holder Name', placeholder: 'Anish Shrestha', type: 'text' }
    ]
  }
];

export const BalanceUpload: React.FC<BalanceUploadProps> = ({ 
  currentUser, 
  onBalanceUpdated, 
  onTransactionCompleted,
  addToast
}) => {
  // Use user's profile country as the default selected country
  const [selectedCountry, setSelectedCountry] = useState<string>(
    ['USA', 'FRA', 'KOR', 'BRA', 'KEN', 'NPL'].includes(currentUser.country) 
      ? currentUser.country 
      : 'USA'
  );
  
  const [activeTab, setActiveTab] = useState<'bank' | 'card' | 'regional'>('bank');
  const [selectedMethod, setSelectedMethod] = useState<DepositOption | null>(null);
  
  // Form input values
  const [depositAmount, setDepositAmount] = useState<string>('50');
  const [formFields, setFormFields] = useState<Record<string, string>>({});
  
  // Checkout VM states
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successPayload, setSuccessPayload] = useState<any>(null);

  // Nepal Account Link & Verification states
  const [nepalAccounts, setNepalAccounts] = useState<any[]>(currentUser.nepalAccounts || [
    { provider: 'esewa', accountId: '9841234567', accountName: 'Sarah Jenkins', authorized: true, authorizedAt: new Date().toISOString() }
  ]);
  const [showLinkModal, setShowLinkModal] = useState<boolean>(false);
  const [linkProvider, setLinkProvider] = useState<'esewa' | 'khalti' | 'bank'>('esewa');
  const [linkAccountId, setLinkAccountId] = useState<string>('');
  const [linkAccountName, setLinkAccountName] = useState<string>('');
  const [linkMpin, setLinkMpin] = useState<string>('');
  const [linkingStatus, setLinkingStatus] = useState<'idle' | 'linking' | 'success' | 'error'>('idle');
  const [linkError, setLinkError] = useState<string>('');

  const [checkingAuthId, setCheckingAuthId] = useState<string | null>(null);
  const [checkAuthResult, setCheckAuthResult] = useState<string | null>(null);

  const handleLinkNepalAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkAccountId) return;
    
    setLinkingStatus('linking');
    setLinkError('');
    
    try {
      const resp = await fetch('/api/nepal/link-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          provider: linkProvider,
          accountId: linkAccountId.trim(),
          accountName: linkAccountName || currentUser.displayName
        })
      });
      
      const data = await resp.json();
      if (!resp.ok) {
        setLinkingStatus('error');
        setLinkError(data.error || 'The regional NCHL gateway rejected linking credentials.');
      } else {
        setLinkingStatus('success');
        setNepalAccounts(data.user.nepalAccounts || []);
        addToast(`Successfully linked & authorized your ${linkProvider.toUpperCase()} account in real-time!`, 'success');
        
        // Auto-fill active method fields
        if (selectedMethod && selectedMethod.id.includes(linkProvider)) {
          const mainKey = linkProvider === 'esewa' ? 'esewaId' : linkProvider === 'khalti' ? 'khaltiNumber' : 'accountNumber';
          setFormFields(prev => ({ ...prev, [mainKey]: linkAccountId.trim() }));
        }
        
        setTimeout(() => {
          setShowLinkModal(false);
          setLinkingStatus('idle');
          setLinkAccountId('');
          setLinkAccountName('');
          setLinkMpin('');
        }, 1500);
      }
    } catch (err: any) {
      setLinkingStatus('error');
      setLinkError(`Connection timeout to Nepal central routing router: ${err.message}`);
    }
  };

  const verifyNepalAccountAuth = async (provider: 'esewa' | 'khalti' | 'bank', accountId: string) => {
    setCheckingAuthId(accountId);
    setCheckAuthResult(null);
    
    try {
      const resp = await fetch('/api/nepal/check-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          provider,
          accountId
        })
      });
      
      const data = await resp.json();
      setCheckingAuthId(null);
      if (data.authorized) {
        setCheckAuthResult(`✅ APPROVED: Connected ${provider.toUpperCase()} account (${accountId}) is verified and active with Nepal Clearing House Routing Hub.`);
        addToast(`${provider.toUpperCase()} Authorized Checked: ACTIVE`, 'success');
      } else {
        setCheckAuthResult(`❌ UNLINKED/UNAUTHORIZED: ${data.message || 'Verification rejected.'}`);
        addToast(`${provider.toUpperCase()} Verify Check: UNAUTHORIZED`, 'alert');
      }
    } catch (err: any) {
      setCheckingAuthId(null);
      setCheckAuthResult(`⚠️ SERVER TIMEOUT: Unable to connect to NCHL validation router.`);
    }
    
    setTimeout(() => {
      setCheckAuthResult(null);
    }, 6000);
  };

  // Derive target config details
  const countryConfig = COUNTRIES.find(c => c.code === selectedCountry) || COUNTRIES[0];

  // Filter deposit options by country and tab
  const filteredOptions = DEPOSIT_OPTIONS.filter(opt => {
    const supportsCountry = opt.supportedCountries.includes(selectedCountry);
    const supportsType = opt.type === activeTab;
    return supportsCountry && supportsType;
  });

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedCountry(val);
    setSelectedMethod(null);
    setFormFields({});
    setStatus('idle');
  };

  const handleSelectMethod = (method: DepositOption) => {
    setSelectedMethod(method);
    setFormFields({});
    setStatus('idle');
  };

  const handleInputChange = (key: string, value: string) => {
    setFormFields(prev => ({ ...prev, [key]: value }));
  };

  const calculateFees = (valUsd: number) => {
    if (!selectedMethod || isNaN(valUsd) || valUsd <= 0) return 0;
    const feeStr = selectedMethod.fee.toLowerCase();
    if (feeStr.includes('free')) {
      return 0;
    }
    if (feeStr.includes('%')) {
      const percentage = parseFloat(feeStr.replace(/[^0-9.]/g, ''));
      return parseFloat((valUsd * (percentage / 100)).toFixed(2));
    }
    if (feeStr.includes('flat') || feeStr.includes('rate') || feeStr.includes('ksh') || feeStr.includes('€')) {
      // Small mock fee conversions
      return 0.50;
    }
    return 0;
  };

  const handleSubmitDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMethod) return;

    const amountNum = parseFloat(depositAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      addToast('Please enter a valid deposit amount', 'alert');
      return;
    }

    if (amountNum < selectedMethod.minAmountUsd) {
      addToast(`Minimum deposit for ${selectedMethod.name} is $${selectedMethod.minAmountUsd} USD`, 'alert');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    // Prepare deposit package
    const cents = Math.round(amountNum * 100);
    const feeCents = Math.round(calculateFees(amountNum) * 100);

    try {
      const response = await fetch('/api/wallet/deposit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: currentUser.id,
          amountCents: cents,
          feeCents: feeCents,
          methodName: selectedMethod.name,
          country: selectedCountry,
          paymentFields: formFields
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setStatus('error');
        setErrorMessage(data.error || 'The clearing treasury node rejected your deposit parameters.');
        addToast('Deposit Clearance Failed!', 'alert');
      } else {
        setStatus('success');
        setSuccessPayload(data.transaction);
        // Call parent handlers immediately
        onBalanceUpdated(data.updatedBalance);
        onTransactionCompleted();
        addToast(`Successfully loaded $${amountNum.toFixed(2)} into ledger!`, 'success');
      }
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(`Network or clearance server timeout: ${err.message}`);
      addToast('Deposit clearance server timeout!', 'alert');
    }
  };

  const getMethodIcon = (iconName: string) => {
    switch (iconName) {
      case 'landmark':
        return <Landmark className="w-5 h-5 text-emerald-500" />;
      case 'credit':
        return <CreditCard className="w-5 h-5 text-sky-500" />;
      case 'mobile':
        return <Smartphone className="w-5 h-5 text-purple-500" />;
      case 'flash':
        return <Zap className="w-5 h-5 text-amber-500" />;
      default:
        return <Building className="w-5 h-5 text-emerald-500" />;
    }
  };

  const amountUsdValue = parseFloat(depositAmount) || 0;
  const convertedLocalAmount = amountUsdValue * countryConfig.usdRate;
  const computedUsdFee = calculateFees(amountUsdValue);
  const finalTotalUsdToClear = amountUsdValue + computedUsdFee;

  return (
    <div id="balance_upload_section" className="frosted-glass rounded-3xl p-6 border border-slate-200/20 dark:border-slate-800/40 shadow-md space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100/10 dark:border-slate-800/10 pb-4 gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <span className="bg-emerald-500/10 p-1 rounded-lg text-emerald-500">
              <Building className="w-4 h-4" />
            </span>
            <span>Multicurrency Ledger Deposit Enclave</span>
          </h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
            Simulate real ledger top-ups customized to your local regulatory country.
          </p>
        </div>

        {/* Scalable country switcher node */}
        <div className="relative shrink-0 flex items-center space-x-2 bg-white/20 dark:bg-slate-900/40 rounded-2xl px-3 py-1.5 border border-slate-200/30 dark:border-slate-800/20 shadow-inner">
          <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase select-none">Branch:</span>
          <select
            value={selectedCountry}
            onChange={handleCountryChange}
            className="text-[11px] font-semibold bg-transparent border-none text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-0 outline-none cursor-pointer pr-1"
          >
            {COUNTRIES.map(c => (
              <option key={c.code} value={c.code} className="dark:bg-slate-950 text-slate-800 dark:text-white">
                {c.flag} {c.name} ({c.currencyCode})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* NEPAL REAL-TIME AUTHORIZATION GATEWAY OVERVIEW */}
      {selectedCountry === 'NPL' && (
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 space-y-3.5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h4 className="text-xs font-bold text-emerald-500 dark:text-emerald-400 flex items-center space-x-1.5 uppercase tracking-wide">
                <span>🇳🇵 Nepal Gateway Link & Authorisation Hub</span>
              </h4>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                Register, backtest, and verify your Nepalese eSewa, Khalti, or Bank links directly against the central sandbox gateway router.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowLinkModal(true);
                setLinkingStatus('idle');
                setLinkError('');
              }}
              className="text-[10px] font-bold bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center space-x-1"
            >
              <span>+ Authorise New Link</span>
            </button>
          </div>

          {/* Current verified connected items */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {['esewa', 'khalti', 'bank'].map((prov) => {
              const matched = nepalAccounts.find((acc: any) => acc.provider === prov);
              return (
                <div key={prov} className="bg-white/5 dark:bg-slate-950/40 rounded-xl p-3 border border-slate-200/10 dark:border-slate-800/30 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-white/5 pb-1.5 mb-2">
                    <span className="text-[9px] uppercase tracking-wider font-mono font-bold text-slate-450 dark:text-slate-400">
                      {prov === 'esewa' ? 'eSewa Direct' : prov === 'khalti' ? 'Khalti Cash' : 'NPL Bank Link'}
                    </span>
                    <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${matched ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/15 text-rose-450 border border-rose-500/20'}`}>
                      {matched ? 'Verified' : 'Not Linked'}
                    </span>
                  </div>

                  {matched ? (
                    <div className="space-y-2">
                      <div className="text-[11px] font-mono leading-tight">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{matched.accountId}</p>
                        <p className="text-[9px] text-slate-400 italic">Holder: {matched.accountName}</p>
                      </div>
                      <div className="flex space-x-1 pt-1.5">
                        <button
                          type="button"
                          disabled={checkingAuthId === matched.accountId}
                          onClick={() => verifyNepalAccountAuth(prov as any, matched.accountId)}
                          className="text-[9px] font-mono text-emerald-500 hover:text-emerald-450 dark:text-emerald-400 dark:hover:text-emerald-300 disabled:opacity-50 cursor-pointer flex items-center space-x-1"
                        >
                          {checkingAuthId === matched.accountId ? (
                            <span>Pinging Gateway...</span>
                          ) : (
                            <span>🛡️ Check Active Auth</span>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 py-1">
                      <p className="text-[10px] text-slate-400 italic">No linked routing node resolved.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setLinkProvider(prov as any);
                          setLinkAccountId('');
                          setLinkAccountName('');
                          setShowLinkModal(true);
                          setLinkingStatus('idle');
                          setLinkError('');
                        }}
                        className="text-[9.5px] font-bold text-slate-500 hover:text-slate-200 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                      >
                        ⚡ Link Account Now
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Verification check messages display block if active */}
          {checkAuthResult && (
            <div className="bg-slate-900/40 p-2.5 rounded-xl border border-emerald-500/35 text-[10px] font-sans text-slate-250 dark:text-slate-200 animate-pulse flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{checkAuthResult}</span>
            </div>
          )}
        </div>
      )}

      <AnimatePresence mode="wait">
        {status === 'success' ? (
          /* SUCCESS SCREEN DISPLAY */
          <motion.div
            key="success-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-center py-6 px-4 space-y-4 max-w-sm mx-auto"
          >
            <div className="w-16 h-16 bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-0.5 rounded-full font-bold">
                Clearance Approved
              </span>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mt-2">Funds Injected Successfully!</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 leading-normal">
                An instant ledger clearing sweep has loaded the amount into your vault wallet.
              </p>
            </div>

            <div className="bg-slate-950/20 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-200/10 text-left text-xs font-mono space-y-1.5 shadow-inner">
              <div className="flex justify-between">
                <span className="text-slate-450 dark:text-slate-400">Node Ref Stamp:</span>
                <span className="text-emerald-400 font-bold select-all">{successPayload?.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-450 dark:text-slate-400">Ledger Method:</span>
                <span className="text-slate-200">{successPayload?.note}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800/40 pt-1.5 mt-1.5">
                <span className="text-slate-450 dark:text-slate-400">Amount Standard:</span>
                <span className="text-slate-100 font-bold">${((successPayload?.amount || 0) / 100).toFixed(2)} USD</span>
              </div>
            </div>

            <button
              onClick={() => {
                setStatus('idle');
                setSelectedMethod(null);
                setFormFields({});
              }}
              className="text-xs font-semibold bg-emerald-500 text-slate-950 py-2 px-5 rounded-xl hover:bg-emerald-600 transition shadow cursor-pointer w-full"
            >
              Back to Deposits Dashboard
            </button>
          </motion.div>
        ) : (
          /* REGULAR SELECTION & FORM DESIGN */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* COLUMN LEFT: TABS & OPTIONS TREE (EXPANDS COVERS TO 5 COLS) */}
            <div className="lg:col-span-5 space-y-4">
              
              {/* LEVEL-1 METRIC TABS PANEL */}
              <div className="flex bg-slate-100/10 dark:bg-slate-900/40 rounded-2xl p-1 border border-slate-200/30 dark:border-slate-800/20 shadow-inner">
                <button
                  type="button"
                  onClick={() => { setActiveTab('bank'); setSelectedMethod(null); }}
                  className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${activeTab === 'bank' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Landmark className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Bank Wire</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('card'); setSelectedMethod(null); }}
                  className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${activeTab === 'card' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Cards & Pay</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('regional'); setSelectedMethod(null); }}
                  className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${activeTab === 'regional' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Regional</span>
                </button>
              </div>

              {/* LIST OF FILTERED CHANNELS */}
              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1 no-scrollbar">
                {filteredOptions.length === 0 ? (
                  <div className="text-center py-8 px-4 border border-dashed border-slate-200/20 rounded-2xl">
                    <AlertTriangle className="w-5 h-5 text-slate-400 mx-auto" />
                    <p className="text-[10px] text-slate-400 mt-2 font-mono">
                      No options active under this node code for {countryConfig.name} {countryConfig.flag}
                    </p>
                  </div>
                ) : (
                  filteredOptions.map((opt) => {
                    const isSelected = selectedMethod?.id === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => handleSelectMethod(opt)}
                        className={`p-3.5 rounded-2xl border text-left cursor-pointer transition relative group ${
                          isSelected 
                            ? 'bg-emerald-500/10 border-emerald-500/30 shadow' 
                            : 'bg-white/10 dark:bg-slate-900/10 hover:bg-white/20 dark:hover:bg-slate-800/30 border-slate-200/30 dark:border-slate-800/25'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-xl shrink-0 ${isSelected ? 'bg-emerald-500/20' : 'bg-slate-100/10 dark:bg-slate-800/60'}`}>
                            {getMethodIcon(opt.iconName)}
                          </div>
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                              <span>{opt.name}</span>
                              {isSelected && <Check className="w-3 h-3 text-emerald-400" />}
                            </h4>
                            <p className="text-[10px] text-slate-400 dark:text-slate-505 dark:text-slate-500 line-clamp-2 leading-normal">
                              {opt.description}
                            </p>
                          </div>
                        </div>

                        {/* Badges row inside option */}
                        <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-slate-200/10 text-[9px] font-mono text-slate-450 dark:text-slate-400">
                          <span className="bg-slate-150/10 dark:bg-slate-800/60 px-1.5 py-0.5 rounded border border-slate-200/10">
                            Fee: {opt.fee}
                          </span>
                          <span className="bg-slate-150/10 dark:bg-slate-800/60 px-1.5 py-0.5 rounded border border-slate-200/10">
                            Speed: {opt.speed}
                          </span>
                          <span className="bg-slate-150/10 dark:bg-slate-800/60 px-1.5 py-0.5 rounded border border-slate-200/10">
                            Min: ${opt.minAmountUsd}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

            </div>

            {/* COLUMN RIGHT: PAYMENT FORM / CALCULATION (EXPANDS TO 7 COLS) */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {selectedMethod ? (
                  <motion.form
                    key={selectedMethod.id}
                    onSubmit={handleSubmitDeposit}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="p-5 rounded-3xl border border-emerald-500/10 bg-slate-100/5 dark:bg-slate-900/10 space-y-4"
                  >
                    {/* Selected payment title */}
                    <div className="flex justify-between items-center bg-slate-900/10 dark:bg-slate-950/20 p-3 rounded-2xl">
                      <div className="flex items-center space-x-2">
                        {getMethodIcon(selectedMethod.iconName)}
                        <div>
                          <p className="text-[10px] uppercase font-mono text-slate-400 leading-none">Selected Gateway</p>
                          <p className="text-xs font-bold text-slate-950 dark:text-white mt-1">{selectedMethod.name}</p>
                        </div>
                      </div>
                      <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 px-2.5 py-1 rounded-full uppercase tracking-wider font-bold shrink-0">
                        {selectedMethod.speed}
                      </span>
                    </div>

                    {/* CORE INPUT: MOUNT DEPOSIT VALUE IN USD */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        Amount to deposit ($ USD)
                      </label>
                      <div className="relative rounded-2xl border border-slate-200/40 dark:border-slate-800/50 bg-white/10 dark:bg-slate-900/20 px-3.5 py-3 flex items-center shadow-inner">
                        <span className="text-base font-mono text-slate-400 mr-2 shrink-0 select-none">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          required
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-transparent border-none text-base font-mono font-bold focus:outline-none text-slate-800 dark:text-white"
                        />
                        
                        {/* Converted local currency indicator to scale */}
                        <div className="bg-slate-100/10 dark:bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-200/50 dark:border-slate-700/55 text-[10px] font-mono font-bold flex items-center space-x-1 shrink-0 text-slate-400">
                          <span>≈</span> 
                          <span className="text-slate-200">{countryConfig.currencySymbol}{convertedLocalAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                          <span className="text-[8px] uppercase tracking-wider text-slate-500">{countryConfig.currencyCode}</span>
                        </div>
                      </div>
                    </div>

                    {/* DYNAMIC FORM FIELDS INTEGRATION */}
                    {selectedMethod.fields.length > 0 && (
                      <div className="space-y-3.5 pt-1 border-t border-slate-200/10">
                        <p className="text-[9px] uppercase font-mono font-bold text-slate-450 dark:text-slate-405 text-slate-400 tracking-wider">
                          🔒 Secure Authorization Fields
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedMethod.fields.map((f) => (
                            <div key={f.key} className="space-y-1">
                              <label className="block text-[10px] font-medium text-slate-400">
                                {f.label}
                              </label>
                              <input
                                type={f.type}
                                required
                                placeholder={f.placeholder}
                                value={formFields[f.key] || ''}
                                onChange={(e) => handleInputChange(f.key, e.target.value)}
                                className="w-full text-[11px] font-mono bg-white/20 dark:bg-slate-800 border border-slate-200/35 dark:border-slate-700/60 rounded-xl px-3 py-2 text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500/80 focus:ring-1 focus:ring-emerald-500/30"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* MOCK FEE BREAKDOWN INDICATOR */}
                    <div className="bg-slate-950/20 rounded-2xl p-3 border border-slate-200/5 text-[10px] font-mono text-slate-400 space-y-1.5 shadow-inner">
                      <div className="flex justify-between">
                        <span>Ledger Net Amount:</span>
                        <span className="text-slate-200 font-bold">${amountUsdValue.toFixed(2)} USD</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Gateway Clearing Fee ({selectedMethod.fee}):</span>
                        <span className="text-slate-350">${computedUsdFee.toFixed(2)} USD</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-800/40 pt-1.5 mt-1.5 text-xs text-slate-200 font-bold">
                        <span>Grand Cash clearing:</span>
                        <span className="text-emerald-400">${finalTotalUsdToClear.toFixed(2)} USD</span>
                      </div>
                    </div>

                    {/* ERROR BOX DISPLAY */}
                    {status === 'error' && (
                      <div className="bg-red-950/20 border border-red-500/30 text-red-200 p-3 rounded-xl text-[11px] flex items-start space-x-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    {/* DEPOSIT ACTION TRIGGER */}
                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 shadow"
                    >
                      {status === 'loading' ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          <span>Pre-authorizing clearing route...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 text-slate-950" />
                          <span>Authorize & Deposit ${amountUsdValue.toFixed(2)} to wallet</span>
                        </>
                      )}
                    </button>
                    
                    <p className="text-[8px] text-center text-slate-500 italic leading-normal">
                      Secured via SocialPay sandbox gateway engine. ISO-20022 compliant.
                    </p>
                  </motion.form>
                ) : (
                  /* IDLE STATE NO METHOD SELECTED */
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200/25 dark:border-slate-800/30 rounded-3xl min-h-[300px]">
                    <Building className="w-9 h-9 text-slate-400/80 mb-3 animate-pulse" />
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300">Select Funding Gateway Option</h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[240px] leading-relaxed mx-auto">
                      Choose any payment category tab on the left, then expand a local method to fill payment metadata credentials and pre-authorize.
                    </p>
                    <div className="mt-4 flex items-center space-x-1 bg-emerald-500/10 text-emerald-400 text-[9px] font-mono px-3 py-1 rounded-full border border-emerald-500/20">
                      <ShieldCheck className="w-3 h-3 shrink-0" />
                      <span>Regulatory country filters enabled (scales globally)</span>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

          </div>
        )}
      </AnimatePresence>

      {/* THE NEPAL LINKING DIALOG MODAL Overlay */}
      <AnimatePresence>
        {showLinkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-emerald-500/30 text-white rounded-3xl p-5 w-full max-w-sm shadow-2xl space-y-4"
              id="nepal_auth_modal"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Link Nepalese Routing Enclave
                </h4>
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="text-slate-450 hover:text-white cursor-pointer text-sm"
                >
                  ✕
                </button>
              </div>

              {linkError && (
                <div className="bg-red-950/50 border border-red-500/20 text-red-200 p-2.5 rounded-lg text-[10px] flex items-center space-x-1.5 leading-normal">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>{linkError}</span>
                </div>
              )}

              {linkingStatus === 'success' ? (
                <div className="text-center py-4 space-y-2">
                  <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-5 h-5 animate-pulse" />
                  </div>
                  <p className="text-xs font-bold text-white">Authorization Successful!</p>
                  <p className="text-[10px] text-slate-400">Nepal gateway account authorized & stored securely.</p>
                </div>
              ) : (
                <form onSubmit={handleLinkNepalAccount} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-mono text-slate-400">
                      Payment Provider Gateway
                    </label>
                    <select
                      value={linkProvider}
                      onChange={(e) => setLinkProvider(e.target.value as any)}
                      className="w-full text-xs font-mono bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                    >
                      <option value="esewa" className="bg-slate-900">eSewa Wallet Portal</option>
                      <option value="khalti" className="bg-slate-900">Khalti Wallet Gateway</option>
                      <option value="bank" className="bg-slate-900">IPS Connected Nepalese Bank</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-mono text-slate-400">
                      {linkProvider === 'bank' ? 'Bank Account Number' : 'Wallet ID / Mobile Number (98XXXXXXXX)'}
                    </label>
                    <input
                      type="text"
                      required
                      value={linkAccountId}
                      onChange={(e) => setLinkAccountId(e.target.value)}
                      placeholder={linkProvider === 'bank' ? '012345678912' : '98XXXXXXXX'}
                      className="w-full text-xs font-mono bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-mono text-slate-400">
                      Account Holder Registered Name
                    </label>
                    <input
                      type="text"
                      required
                      value={linkAccountName}
                      onChange={(e) => setLinkAccountName(e.target.value)}
                      placeholder="e.g. Sarah Jenkins"
                      className="w-full text-xs bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-mono text-slate-400">
                      Secure PIN / MPIN Credentials (4-digit)
                    </label>
                    <input
                      type="password"
                      required
                      maxLength={linkProvider === 'bank' ? 12 : 4}
                      value={linkMpin}
                      onChange={(e) => setLinkMpin(e.target.value)}
                      placeholder="••••"
                      className="w-full text-xs font-mono bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex space-x-2.5 pt-2">
                    <button
                      type="submit"
                      disabled={linkingStatus === 'linking'}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 rounded-xl py-2 text-[10px] uppercase font-bold tracking-wider cursor-pointer"
                    >
                      {linkingStatus === 'linking' ? 'Authorizing...' : 'Settle Link & Authorise'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLinkModal(false)}
                      className="bg-white/5 hover:bg-white/10 text-white rounded-xl px-4 py-2 text-[10px] uppercase font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
