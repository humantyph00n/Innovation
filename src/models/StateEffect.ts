// import { RulesScope, Decrees } from "../types/enums";
// import { Card } from "./Card";
// import { GameSession } from "./GameSession";

// export class StateEffect {
//     protected Session: GameSession;
//     protected Scope: RulesScope;
    
//     constructor(data: { GameSession }) {
//         this.Session = data.GameSession;
//         this.Scope = RulesScope.INTRINSIC;
//     }

//     public Source() {}
//     public OnActivate() {}

//     public getScoreTotalModifier ( context: Card ) { return 0; }
//     public getAchievementTotalModifier ( context: Card ) { return 0; }
//     public getDecreeRequirementModifier ( context: Card, decree: Decrees ) { return false; }
//     public getAgeValueModifier ( context: Card ) { return 0; }
// }

// export class ScoreTotalModifer extends StateEffect {
//     private Modifier: number;
    
//     constructor(data: { GameSession, modifier }) {
//         super( data.GameSession );
//         this.Modifier = data.modifier;
//     }

//     public getScoreTotalModifier ( context: Card ) { return this.Modifier; }
// }

// export class AchievementTotalModifier extends StateEffect {
//     private Modifier: number;
    
//     constructor(data: { GameSession, modifier }) {
//         super( data.GameSession );
//         this.Modifier = data.modifier;
//     }

//     public getAchievementTotalModifier ( context: Card ) { return this.Modifier; }
// }

// export class DecreeRequirementModifier extends StateEffect {
//     private Decree: Decrees;
    
//     constructor(data: { GameSession, decree }) {
//         super( data.GameSession );
//         this.Decree = data.decree;
//     }

//     public getDecreeRequirementModifier ( context: Card, decree: Decrees ) { return this.Decree == decree ; }
// }

// export class AgeValueModifier extends StateEffect {
//     private Modifier: number;
    
//     constructor(data: { GameSession, modifier }) {
//         super( data.GameSession );
//         this.Scope = RulesScope.DOGMA;
//         this.Modifier = data.modifier;
//     }

//     public getAgeValueModifier ( context: Card ) { return this.Modifier; }
// }