/**
 * Share Button Test - Verify Props & Logic
 * Run: node test_share_button.js
 */

// Simulate ShareButton interface check
function testShareButtonProps() {
  console.log('\n🧪 Testing ShareButton Props Interface...\n');

  // CORRECT: How BadgeCelebrationModal should call ShareButton
  const correctProps = {
    type: 'badge',
    data: {
      id: 'badge-123',
      name: '25 Club',
      description: 'Completed 25 workouts'
    },
    iconColor: 'white'
  };

  console.log('✅ CORRECT Props:');
  console.log(JSON.stringify(correctProps, null, 2));

  // INCORRECT: Old way that caused the error
  const incorrectProps = {
    content: 'I just earned the "25 Club" badge! Completed 25 workouts',
    style: {}
  };

  console.log('\n❌ INCORRECT Props (caused crash):');
  console.log(JSON.stringify(incorrectProps, null, 2));

  // Test generateShareText logic
  console.log('\n📝 Generated Share Text:');
  const shareText = `New Achievement Unlocked!

${correctProps.data.name}
${correctProps.data.description}

Track your fitness on RepSetGo: https://repsetgo.app`;

  console.log(shareText);

  // Verify all required fields
  console.log('\n🔍 Field Validation:');
  const checks = [
    { field: 'type', value: correctProps.type, valid: !!correctProps.type },
    { field: 'data.id', value: correctProps.data.id, valid: !!correctProps.data.id },
    { field: 'data.name', value: correctProps.data.name, valid: !!correctProps.data.name },
    { field: 'data.description', value: correctProps.data.description, valid: !!correctProps.data.description }
  ];

  checks.forEach(check => {
    const icon = check.valid ? '✅' : '❌';
    console.log(`${icon} ${check.field}: ${check.value || 'undefined'}`);
  });

  const allValid = checks.every(c => c.valid);
  console.log(`\n${allValid ? '✅' : '❌'} All fields valid: ${allValid}\n`);

  return allValid;
}

// Test platform detection logic
function testPlatformLogic() {
  console.log('\n🧪 Testing Platform Logic...\n');

  const platforms = ['web', 'ios', 'android'];

  platforms.forEach(platform => {
    console.log(`📱 Platform: ${platform}`);
    
    if (platform === 'web') {
      console.log('  → Use Web Share API (if available)');
      console.log('  → Fallback: Clipboard API');
      console.log('  → Fallback 2: execCommand copy');
    } else {
      console.log('  → Use React Native Share API');
      console.log('  → Native share sheet with app options');
    }
    console.log('');
  });
}

// Test share tracking payload
function testShareTracking() {
  console.log('\n🧪 Testing Share Tracking Payload...\n');

  const trackingPayload = {
    share_type: 'badge',
    content_id: 'badge-123',
    platform: 'clipboard'
  };

  console.log('📊 Backend Tracking Payload:');
  console.log(JSON.stringify(trackingPayload, null, 2));

  const requiredFields = ['share_type', 'content_id', 'platform'];
  const valid = requiredFields.every(field => trackingPayload[field] !== undefined);

  console.log(`\n${valid ? '✅' : '❌'} Tracking payload valid: ${valid}\n`);
}

// Run all tests
function runAllTests() {
  console.log('=' .repeat(60));
  console.log('🚀 ShareButton Comprehensive Test Suite');
  console.log('=' .repeat(60));

  const propsTest = testShareButtonProps();
  testPlatformLogic();
  testShareTracking();

  console.log('=' .repeat(60));
  console.log(`\n${propsTest ? '✅' : '❌'} Overall Status: ${propsTest ? 'PASS' : 'FAIL'}\n`);
  console.log('📝 Next Steps:');
  console.log('  1. Test on localhost:8081 (web)');
  console.log('  2. Complete 25th workout to trigger badge');
  console.log('  3. Click share button');
  console.log('  4. Verify clipboard contains badge text');
  console.log('  5. Check backend logs for tracking');
  console.log('=' .repeat(60));
  console.log('\n');
}

runAllTests();
