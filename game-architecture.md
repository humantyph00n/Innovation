# Innovation-Style Card Game Architecture

## Overview
A cross-platform civilization-building card game based on Innovation mechanics. Players race to earn achievements by developing their tableau through ages 1-10. Features a mandatory base game set plus optional expansions that modify rules and add new mechanics. The game uses an icon-based system for sharing and demanding Dogma effects. All sets are available to all players.

## Card Sets
- **Base Game** (105 cards - Always included)
- **Echoes of the Past** (105 cards - Optional expansion)
- **Cities of Destiny** (75 cards - Optional expansion)
- **Artifacts of History** (105 cards - Optional expansion)
- **Figures in the Sand** (105 cards - Optional expansion)
- Future expansions supported

## Core Features
- 2-4 player games with team mode (2v2)
- Asynchronous turn-based gameplay
- Icon-based Dogma system with sharing/demand mechanics
- 5 color stacks with splaying mechanics
- Achievement-based victory conditions
- Automatic icon counting display
- Valid action highlighting
- Email-based authentication
- Game invites and history tracking
- Progressive Web App (PWA) for mobile/web

## Technology Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **State Management**: Redux Toolkit
- **UI Library**: Tailwind CSS + Radix UI
- **Card Interactions**: React DnD
- **Animations**: Framer Motion
- **PWA**: Workbox
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js
- **Real-time**: Socket.io
- **Authentication**: JWT + Refresh Tokens
- **Email**: SendGrid
- **Validation**: Zod
- **Rules Engine**: Custom TypeScript

### Database
- **Primary**: PostgreSQL 15+
- **Cache**: Redis
- **ORM**: Prisma
- **Card Data**: JSON configuration files

### Infrastructure
- **Frontend**: Vercel
- **Backend**: Railway or AWS ECS
- **Database**: Supabase or AWS RDS
- **Storage**: AWS S3 (card images)
- **CDN**: CloudFront

## Expansion System Architecture

```mermaid
graph TB
    subgraph Game Setup
        SetSelection[Player Selects Sets]
        RuleConfig[Configure Game Rules]
        DeckComp[Compose Card Deck]
    end
    
    subgraph Card Sets
        BaseSet[Base Game - 100 cards]
        Echoes[Echoes - 50 cards]
        Cities[Cities - 50 cards]
        Artifacts[Artifacts - 50 cards]
        Figures[Figures - 50 cards]
    end
    
    subgraph Rule Modifications
        BaseRules[Base Draw Rules]
        EchoesRules[+Echo Mechanics]
        CitiesRules[+City Bonuses]
        ArtifactsRules[+Artifact Powers]
        FiguresRules[+Figure Abilities]
    end
    
    subgraph Game Engine
        RulesEngine[Combined Rules Engine]
        DrawEngine[Modified Draw System]
        EffectProcessor[Effect Resolution]
        SetContext[Set-Specific Context]
    end
    
    SetSelection --> RuleConfig
    RuleConfig --> RulesEngine
    
    BaseSet --> DeckComp
    Echoes -.-> DeckComp
    Cities -.-> DeckComp
    Artifacts -.-> DeckComp
    Figures -.-> DeckComp
    
    BaseRules --> RulesEngine
    EchoesRules -.-> RulesEngine
    CitiesRules -.-> RulesEngine
    ArtifactsRules -.-> RulesEngine
    FiguresRules -.-> RulesEngine
    
    RulesEngine --> DrawEngine
    RulesEngine --> EffectProcessor
    SetContext --> EffectProcessor
```

## Database Schema

### Core Tables

```sql
-- Users
users {
  id: UUID (PK)
  email: string (unique)
  username: string (unique)
  password_hash: string
  email_verified: boolean
  preferences: JSONB
  created_at: timestamp
}

-- Card sets/expansions
card_sets {
  id: string (PK) -- 'base', 'echoes', 'cities', etc.
  name: string
  description: text
  card_count: integer
  rule_modifications: JSONB
  release_order: integer
  is_base: boolean
}

-- Card definitions
cards {
  id: string (PK) -- 'base_001', 'echoes_001', etc.
  set_id: string (FK)
  name: string
  age: integer (1-11)
  color: enum [red, blue, green, yellow, purple]
  icons: JSONB -- {top_left: 'castle', bottom_left: 'crown', bottom_center: 'leaf', bottom_right: 'clock'}
  dogma_effects: JSONB -- Array of effects with icon requirements
  expansion_tags: string[] -- ['echo', 'city', 'artifact', 'figure']
}

-- Games
games {
  id: UUID (PK)
  status: enum [lobby, active, paused, completed]
  mode: enum [ffa, team]
  active_sets: string[] -- ['base', 'echoes', 'cities']
  achievements_to_win: integer -- Calculated based on players and sets
  current_player_id: UUID (FK)
  actions_remaining: integer
  created_at: timestamp
  updated_at: timestamp
}

-- Game players
game_players {
  id: UUID (PK)
  game_id: UUID (FK)
  user_id: UUID (FK)
  position: integer
  team: integer (nullable)
  status: enum [active, waiting, resigned]
}

-- Game state
game_states {
  id: UUID (PK)
  game_id: UUID (FK)
  turn_number: integer
  state_data: JSONB -- Complete game state including stacks, splays, hands, scores
  age_decks: JSONB -- Remaining cards in each age deck
  special_achievements: JSONB -- Status of Monument, Empire, World, Wonder, Universe
  created_at: timestamp
}

-- Player tableau state
player_tableaus {
  id: UUID (PK)
  game_id: UUID (FK)
  player_id: UUID (FK)
  hand: string[] -- Card IDs in hand
  stacks: JSONB -- {red: {cards: [], splay: 'none'}, blue: {...}, ...}
  score_pile: string[] -- Card IDs in score pile
  achievements: integer[] -- Claimed achievement numbers
  icon_counts: JSONB -- Current visible icon counts by type
}

-- Player statistics by set combination
player_stats {
  id: UUID (PK)
  user_id: UUID (FK)
  set_combination: string[] -- ['base', 'echoes']
  games_played: integer
  games_won: integer
  favorite_cards: JSONB
  updated_at: timestamp
}
```

## Game Mechanics Implementation

### Icon System
```json
{
  "iconTypes": ["castle", "crown", "leaf", "lightbulb", "factory", "clock"],
  "iconPositions": {
    "top_left": "Row 1 left - visible when splayed right",
    "bottom_left": "Row 2 left - visible when splayed right or up",
    "bottom_center": "Row 2 center - visible when splayed up",
    "bottom_right": "Row 2 right - visible when splayed left or up"
  },
  "splayMechanics": {
    "none": { "iconsRevealed": 0 },
    "left": { "iconsRevealed": 1, "reveals": ["bottom_right"] },
    "right": { "iconsRevealed": 2, "reveals": ["top_left", "bottom_left"] },
    "up": { "iconsRevealed": 3, "reveals": ["bottom_left", "bottom_center", "bottom_right"] }
  }
}
```

### Dogma Effect Structure
```json
{
  "effectId": "agriculture_dogma",
  "iconType": "leaf",
  "effects": [
    {
      "type": "demand",
      "text": "Return a card with a leaf from your hand",
      "actions": ["return_card"],
      "conditions": {"has_icon_in_hand": "leaf"}
    },
    {
      "type": "non_demand",
      "text": "Draw and meld a card of value one higher",
      "actions": ["draw_and_meld"],
      "value_modifier": 1
    }
  ]
}
```

### Echoes of the Past
```json
{
  "modifies": {
    "drawRules": {
      "echoDraws": true,
      "description": "When you play an Echo card, draw an additional card"
    }
  },
  "adds": {
    "echoMechanic": {
      "type": "triggered",
      "trigger": "play_echo_card",
      "effect": "draw_card"
    }
  }
}
```

### Cities of Destiny
```json
{
  "modifies": {
    "tableauRules": {
      "cityZones": true,
      "description": "One zone becomes a 'City' with special bonuses"
    }
  },
  "adds": {
    "cityBonus": {
      "type": "zone_modifier",
      "effect": "cards_in_city_zone_cost_1_less"
    }
  }
}
```

### Artifacts of History
```json
{
  "modifies": {
    "drawRules": {
      "artifactDraw": true,
      "description": "Draw 2 cards when an Artifact enters play"
    }
  },
  "adds": {
    "artifactPersistence": {
      "type": "permanent",
      "effect": "artifacts_remain_when_covered"
    }
  }
}
```

### Figures in the Sand
```json
{
  "modifies": {
    "turnStructure": ["draw", "figure_phase", "main", "end"]
  },
  "adds": {
    "figurePhase": {
      "type": "phase",
      "description": "Activate one Figure ability without cost"
    }
  }
}
```

## Card Data Structure

```json
{
  "id": "base_agriculture",
  "set": "base",
  "name": "Agriculture",
  "age": 1,
  "color": "yellow",
  "icons": {
    "top_left": null,
    "bottom_left": "leaf",
    "bottom_center": "leaf",
    "bottom_right": "leaf"
  },
  "dogma": {
    "iconType": "leaf",
    "effects": [
      {
        "type": "non_demand",
        "text": "You may return a card from your hand. If you do, draw and score a card of value one higher."
      }
    ]
  }
}
```

### Expansion Card Example
```json
{
  "id": "echoes_015",
  "set": "echoes",
  "name": "Temporal Echo",
  "age": 4,
  "color": "blue",
  "icons": {
    "top_left": "clock",
    "bottom_left": null,
    "bottom_center": "clock",
    "bottom_right": "lightbulb"
  },
  "dogma": {
    "iconType": "clock",
    "effects": [
      {
        "type": "demand",
        "text": "Transfer a card from your score pile to my score pile"
      },
      {
        "type": "non_demand",
        "text": "Draw and foreshadow a card of any value"
      }
    ]
  },
  "expansionTag": "echo"
}
```

## Game State Structure

```json
{
  "gameId": "uuid",
  "activeSets": ["base", "echoes"],
  "achievementsToWin": 7,
  "turn": 5,
  "currentPlayer": "player_1",
  "actionsRemaining": 1,
  "ageDecks": {
    "1": ["base_001", "base_002"],
    "2": ["base_015", "echoes_012"],
    "3": ["base_028"]
  },
  "availableAchievements": [3, 4, 5, 6, 7, 8, 9],
  "specialAchievements": {
    "monument": null,
    "empire": null,
    "world": "player_2",
    "wonder": null,
    "universe": null
  },
  "players": {
    "player_1": {
      "hand": ["base_agriculture", "echoes_015"],
      "stacks": {
        "red": {
          "cards": ["base_archery", "base_construction"],
          "splay": "left",
          "topCard": "base_construction"
        },
        "blue": {
          "cards": ["base_writing"],
          "splay": "none",
          "topCard": "base_writing"
        },
        "green": null,
        "yellow": {
          "cards": ["base_agriculture", "base_fermenting", "base_road_building"],
          "splay": "up",
          "topCard": "base_road_building"
        },
        "purple": null
      },
      "scorePile": ["base_tools", "base_sailing"],
      "achievements": [1, 2],
      "iconCounts": {
        "castle": 2,
        "crown": 1,
        "leaf": 5,
        "lightbulb": 0,
        "factory": 0,
        "clock": 3
      }
    }
  }
}
```

## API Endpoints

### Game Setup
- `GET /api/sets` - Get all available card sets
- `GET /api/sets/:id/cards` - Get cards in a specific set
- `GET /api/sets/:id/rules` - Get rule modifications for a set
- `POST /api/games/create` - Create game with selected sets
- `GET /api/games/:id/rules` - Get combined rules for game

### Game Actions
- `POST /api/games/:id/draw` - Execute draw action
- `POST /api/games/:id/meld` - Meld a card from hand
- `POST /api/games/:id/dogma` - Activate a Dogma effect
- `POST /api/games/:id/achieve` - Claim an achievement
- `GET /api/games/:id/valid-actions` - Get current valid actions
- `POST /api/games/:id/resolve-dogma` - Submit choices during Dogma resolution
- `POST /api/games/:id/splay` - Change stack splay direction

### Statistics
- `GET /api/stats/by-sets` - Stats grouped by set combinations
- `GET /api/stats/popular-combinations` - Most played set combinations
- `GET /api/stats/card-usage/:setId` - Card usage statistics by set

## UI/UX Components

### Game Creation Screen
```typescript
interface GameCreationUI {
  playerCount: 2 | 3 | 4;
  teamMode: boolean; // Only for 4 players
  expansionToggles: {
    echoes: boolean;
    cities: boolean;
    artifacts: boolean;
    figures: boolean;
  };
  achievementsNeeded: number; // Auto-calculated
  totalCards: number; // Shows deck size
}
```

### Card Display
```typescript
interface CardDisplay {
  name: string;
  age: number;
  color: CardColor;
  icons: {
    topLeft?: IconType;
    bottomLeft?: IconType;
    bottomCenter?: IconType;
    bottomRight?: IconType;
  };
  dogmaText: string;
  setIndicator: SetBadge;
  isTopCard: boolean;
  splayDirection?: SplayDirection;
}
```

### Icon Counter Display
```typescript
interface IconCounter {
  playerName: string;
  iconCounts: {
    castle: number;
    crown: number;
    leaf: number;
    lightbulb: number;
    factory: number;
    clock: number;
  };
  totalIcons: number;
  isActive: boolean; // Highlight active player
}
```

### Game UI Elements
- **Icon Counter**: Always-visible display of each player's icon counts
- **Valid Actions**: Highlighted buttons for currently valid actions
- **Stack Display**: Visual representation of splayed stacks
- **Achievement Tracker**: Progress bars showing score pile values vs requirements
- **Dogma Resolution**: Step-by-step UI for resolving complex Dogma effects
- **Special Achievements**: Icons showing progress toward special achievements

## Development Roadmap

### Phase 1: Core Foundation (Weeks 1-2)
- Set up project repository
- Create card database (base set)
- Design game state structure
- Build basic authentication

### Phase 2: Rules Engine (Weeks 3-4)
- Implement icon counting system
- Build Dogma resolution engine
- Create sharing/demand logic
- Implement splay mechanics

### Phase 3: Backend Development (Weeks 5-7)
- Game creation and lobby
- Turn management system
- Achievement checking logic
- Async game state updates

### Phase 4: Frontend Core (Weeks 8-10)
- PWA setup with React/TypeScript
- Card rendering with icons
- Stack display with splaying
- Drag-drop for melding

### Phase 5: Game UI (Weeks 11-13)
- Icon counter display
- Valid action highlighting
- Dogma resolution interface
- Achievement tracker

### Phase 6: Expansion Integration (Weeks 14-16)
- Add expansion card sets
- Implement expansion mechanics
- Test set combinations
- Balance adjustments

### Phase 7: Multiplayer Features (Weeks 17-18)
- Game invites
- Turn notifications
- Game history
- Statistics tracking

### Phase 8: Polish & Launch (Weeks 19-20)
- Tutorial creation
- Performance optimization
- Beta testing
- Production deployment

## Testing Strategy

### Set Combination Testing
- Test all 16 possible set combinations
- Verify rule interactions
- Check for conflicts
- Balance validation

### Expansion-Specific Tests
```typescript
describe('Expansion Mechanics', () => {
  test('Echo cards trigger bonus draws');
  test('City zones apply cost reduction');
  test('Artifacts persist when covered');
  test('Figure phase allows free activation');
  test('Multiple expansions interact correctly');
});
```

## Future Expansion Support

### Adding New Sets
1. Define new set in `card_sets` table
2. Add cards to `cards` table
3. Create rule modifications JSON
4. Implement set-specific mechanics
5. Add UI components if needed
6. Test with existing sets
7. Deploy update

### Backward Compatibility
- Never modify existing card IDs
- Use versioned rule engines
- Maintain legacy game support
- Progressive enhancement for new features