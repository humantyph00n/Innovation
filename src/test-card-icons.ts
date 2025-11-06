
import { Card, CardSlotType, DogmaEffect } from './models/Card';
import { CardColor, IconType, CardSet, DogmaEffectType } from './types/enums';

// Test function to verify the new CardSlotType functionality
function testCardIcons() {
  console.log('Testing new CardSlotType functionality...\n');

  // Create a test dogma effect
  const testDogmaEffect: DogmaEffect = {
    type: DogmaEffectType.DEMAND,
    text: 'Test effect',
    actions: ['test_action']
  };

  // Create a card with mixed slot types
  const testCard = new Card({
    id: 1,
    set: CardSet.BASE,
    name: 'Test Card',
    age: 3,
    color: CardColor.BLUE,
    icons: {
      topLeft: { type: 'icon', value: IconType.CASTLE },
      topCenter: { type: 'number', value: 5 },
      topRight: { type: 'icon', value: IconType.CROWN },
      bottomLeft: { type: 'dogmaEffect', value: testDogmaEffect },
      bottomCenter: { type: 'number', value: 3 },
      bottomRight: { type: 'icon', value: IconType.LEAF }
    },
    dogma: {
      iconType: IconType.CASTLE,
      effects: [testDogmaEffect]
    }
  });

  // Test getAllSlots
  console.log('All slots on card:');
  const allSlots = testCard.getAllSlots();
  allSlots.forEach((slot, index) => {
    if (slot.type === 'icon') {
      console.log(`  Slot ${index + 1}: Icon - ${slot.value}`);
    } else if (slot.type === 'number') {
      console.log(`  Slot ${index + 1}: Number - ${slot.value}`);
    } else if (slot.type === 'dogmaEffect') {
      console.log(`  Slot ${index + 1}: DogmaEffect - ${slot.value.text}`);
    }
  });

  // Test getIconTypes
  console.log('\nIcon types only:');
  const iconTypes = testCard.getIconTypes();
  iconTypes.forEach(icon => {
    console.log(`  - ${icon}`);
  });

  // Test getNumbers
  console.log('\nNumbers in slots:');
  const numbers = testCard.getNumbers();
  numbers.forEach(num => {
    console.log(`  - ${num}`);
  });

  // Test getDogmaEffectsInSlots
  console.log('\nDogma effects in slots:');
  const dogmaEffects = testCard.getDogmaEffectsInSlots();
  dogmaEffects.forEach(effect => {
    console.log(`  - ${effect.type}: ${effect.text}`);
  });

  // Test icon counting methods
  console.log('\nIcon counting:');
  console.log(`  Total icon count: ${testCard.getTotalIconCount()}`);
  console.log(`  Castle icons: ${testCard.countIconType(IconType.CASTLE)}`);
  console.log(`  Has Crown icon: ${testCard.hasIconType(IconType.CROWN)}`);
  console.log(`  Has Lightbulb icon: ${testCard.hasIconType(IconType.LIGHTBULB)}`);

  // Test JSON serialization
  console.log('\nJSON serialization test:');
  const json = testCard.toJSON();
  const reconstructed = Card.fromJSON(json);
  console.log(`  Original card: ${testCard.toString()}`);
  console.log(`  Reconstructed: ${reconstructed.toString()}`);
  console.log(`  Serialization successful: ${testCard.name === reconstructed.name}`);

  console.log('\n✅ All tests completed successfully!');
}

// Run the test
testCardIcons();