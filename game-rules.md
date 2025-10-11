# Game Rules and Mechanics

## Overview
A civilization-building card game where players race to earn achievements by developing their tableau through the ages. The game uses a unique icon-based system for sharing and demanding effects.

## Victory Conditions

### Achievement Requirements
- **Base target**: 6 achievements (2 players or team game)
- **Adjustments**:
  - +1 achievement per expansion added
  - -1 achievement per player beyond 2
- **Examples**:
  - 2 players, base only: 6 achievements
  - 3 players, base only: 5 achievements  
  - 4 players, base only: 4 achievements
  - 2 players, all 4 expansions: 10 achievements
  - 3 players, 2 expansions: 7 achievements

## Card Organization

### Ages
- **Ages 1-10**: Standard progression
- **Age 11**: Optional advanced age
- Each age contains cards from base game and active expansions

### Colors
- **5 Colors**: Red, Blue, Green, Yellow, Purple
- Cards are stacked by color in tableau
- Only top card of each stack is active

### Icons
- **6 Icon Types**:
  1. Castle (military/defense)
  2. Crown (government/authority)  
  3. Leaf (agriculture/nature)
  4. Lightbulb (science/innovation)
  5. Factory (industry/production)
  6. Clock (time/technology)

## Player Actions (2 per turn)

### 1. Draw
- Draw a card from age equal to highest top card value in your tableau
- If age deck is empty, draw from next available higher age

### 2. Meld
- Play a card from hand to tableau
- Card stacks on matching color pile
- Covers previous card of that color

### 3. Dogma
- Activate top card of one color stack
- Resolve all effects in order
- Icon count determines effect sharing/immunity

### 4. Achieve
- **Requirements**:
  - Have top card value ≥ achievement value
  - Score pile total ≥ 5× achievement value
- Spend one action to claim achievement
- Achievement cards are limited (one per age 1-9)

## Dogma System

### Effect Types
- **"I Demand"**: Attack effects targeting opponents
- **Non-Demand**: Beneficial effects that can be shared

### Icon Resolution
1. Count visible icons of the effect's type in activator's tableau
2. Each opponent counts their visible icons
3. **Immunity**: Opponents with ≥ activator's icons are immune to demands
4. **Sharing**: Immune players MUST execute non-demand effects
5. **Order**: Left of activator → clockwise → activator last

### Common Effects
- **Draw [X]**: Draw X cards from specified age
- **Score [X]**: Move X cards to score pile
- **Meld**: Play card from hand or place on top of a stack
- **Tuck**: Place card under existing stack or start a stack
- **Splay [direction]**: Spread stack to reveal icons
- **Exchange**: Trade cards between players/zones
- **Return**: Send cards back to the bottom of Age stack
- **Junk**: Remove cards from game (expansion mechanic)

## Splaying Mechanics

### Directions and Icon Reveal
- **Left**: Reveals 1 icon per covered card
- **Right**: Reveals 2 icons per covered card
- **Up**: Reveals 3 icons per covered card
- Top card icons always fully visible
- Splaying is permanent until changed by an effect
- If there are 1 or fewer cards remaining in a stack, the stack is no longer splayed

### Icon Positioning on Cards
```
Row 1: [#icon]     [Card Name and Dogma Text]
Row 2: [&icon]         [$icon]            [@icon]
```

### What's Revealed When Splayed
- **Splay Left**: Shows @ icon only (right side of row 2) - 1 icon per card
- **Splay Right**: Shows # icon and & icon (left side of row 1 and left side of row 2) - 2 icons per card
- **Splay Up**: Shows & icon, $ icon, and @ icon (entire row 2) - 3 icons per card

## Special Achievements

### Monument
- Tuck 6+ cards or score 6+ cards in single turn
- A combination of tucking and scoring 6+ cards doesn't count
- Exchanged cards don't count

### Empire  
- Have 3+ visible icons of all 6 types

### World
- Have 12+ clock icons visible

### Wonder
- All 5 colors splayed up or right

### Universe
- All 5 top cards are age 8+

## Tableau Structure

### Player Zones
1. **Hand**: Private cards
2. **Color Stacks** (5): Red, Blue, Green, Yellow, Purple
3. **Score Pile**: Cards scored for achievements
4. **Achievement Display**: Earned achievements

### Stack Management
- Cards stack by color
- Only top card is active for Dogma
- Splaying reveals icons from covered cards
- Tucked cards go to bottom of stack

## Turn Structure

### Starting Actions
- **2 players**: First player gets 1 action on turn 1
- **3 players**: First player gets 1 action on turn 1
- **4 players**: First two players get 1 action on turn 1
- **All subsequent turns**: 2 actions

### Action Economy
- Cannot save actions between turns
- Must complete one action before starting next
- Can take same action twice

## Game Setup

### Initial Setup
1. Shuffle each age deck separately
2. Place age decks in order
3. Deal 2 cards from Age 1 to each player
4. Each player melds one, keeps one in hand
5. Place achievement cards 1-9 available
6. Prepare special achievement cards

### Expansion Integration
- Add expansion cards to respective age decks
- Apply expansion rule modifications
- Add expansion-specific achievements if any

## Expansion Modifications

### Echoes of the Past
- **Echo Draw**: Draw extra card when playing Echo cards
- **Echo Effects**: Time-based mechanics
- **New Effects**: Forecast, Inspire

### Cities of Destiny  
- **City Zones**: Designate one stack as city for bonuses
- **City Bonus**: Cards in city zones cost less/have bonuses
- **New Effects**: Endorse, Standardize

### Artifacts of History
- **Artifact Persistence**: Artifacts remain when covered
- **Artifact Draw**: Draw 2 when artifact enters play
- **New Effects**: Excavate, Compel

### Figures in the Sand
- **Figure Phase**: Additional phase for free figure activation
- **Turn Structure**: Draw → Figure → Main → End
- **New Effects**: Decree, Glorify

## Important Rules Clarifications

### Drawing Cards
- If required age deck is empty, draw from next higher Age stack
- If no cards available at all, drawing fails
- "Draw and X" means draw first, then do X with that card

### Scoring
- Score pile cards only count for achievement requirements
- Cards can be scored from hand, board, or other zones
- The backs of cards in a Score pile is public information

### Melding
- Melding covers previous card completely
- Can meld over empty color slot
- Some effects let you meld specific cards

### Icon Counting
- Count all visible icons of specified type
- Icons on splayed cards count if visible
- Top card icons always count
- # icons appear only on row 1 (left side)
- &, $, and @ icons appear only on row 2

### Effect Resolution
- Complete each effect fully before next
- "You may" effects are optional
- Mandatory effects must be done if possible
- If impossible, skip that part

## Timing and Priority

### Simultaneous Effects
- Active player chooses order
- Complete one player's effects before next

### Triggered Abilities
- Resolve in order they triggered
- New triggers wait until current resolution

### Game End
- Game ends immediately when achievement target reached
- If a card draw effect occurs and there are no cards to draw, the player with the largest total value score pile or their team with the largest total score combined wins.  If two or more have the same total value in their score pile, it is a tie.
- No final turns or cleanup

## Card Layout Reference

### Visual Card Structure
```
+------------------------+
| [#]   NAME & DOGMA     |  Row 1
| [&]      [$]      [@]  |  Row 2
+------------------------+
```

### Icon Distribution
- **Row 1**: # icon on left (0-1 icon), card name and dogma text
- **Row 2**: & icon on left (0-1 icon) , $ icon in center (0-1 icon), @ icons on right (0-1 icon)
- Total icons per card typically ranges from 1-3
- Higher age cards tend to have more icons

### Splay Visibility Guide
```
Normal Stack (no splay):
- Only top card fully visible

Splay Left (→):
- Reveals: @ icons (right side of row 2)
- Icons per card: ~1

Splay Right (←):
- Reveals: # icon (left side of row 1) + & icon (left side of row 2)
- Icons per card: ~2

Splay Up (↑):
- Reveals: Entire row 2 (& and $ and @ icons)
- Icons per card: ~3
```

### Example Icon Counting
If a stack has 3 cards splayed right:
- Top card: All icons visible
- Middle card: # icons visible (~2 icons revealed)
- Bottom card: # icons visible (~2 icons revealed)
- Total visible: All top card icons + ~4 additional icons