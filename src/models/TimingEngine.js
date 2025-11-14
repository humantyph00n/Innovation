"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RulesStateMachine = exports.TimginEngine = void 0;
var enums_1 = require("../types/enums");
var TimginEngine = /** @class */ (function () {
    function TimginEngine(data) {
        this.State = data.gameState;
    }
    TimginEngine.prototype.StartGame = function () {
        this.GetMatchState() == enums_1.GameStatus.STARTED;
    };
    TimginEngine.prototype.GetWaitState = function () {
        if (this.GetMatchState() == enums_1.GameStatus.STARTED)
            return;
        return;
    };
    // public async Update(): Promise<void> {
    //     while (this.State.GetStatus() !== GameStatus.COMPLETED) {
    //         try {
    //             const nextState = this.gameState.getNextState();
    //             switch (nextState.type) {
    //                 case 'WAIT_INPUT':
    //                     const input = await this.waitForPlayerInput(nextState.request);
    //                     await this.gameState.processPlayerInput(input);
    //                     break;
    //                 case 'EXECUTE_ACTION':
    //                     await this.gameState.executeAction(nextState.action);
    //                     break;
    //                 case 'PROCESS_EFFECT':
    //                     await this.gameState.processEffect(nextState.effect);
    //                     break;
    //             }
    //             // Yield control to event loop
    //             await this.yield();
    //         } catch (error) {
    //             if (error.name === 'TimeoutError') {
    //                 await this.handleTimeout(error);
    //             } else {
    //                 throw error;
    //             }
    //         }
    //     }
    //     if (this.StateMachine is ExecutionContext executionContext ) {
    //         UpdateExecutionContext(executionContext);
    //     }
    //     else if (stateMachine is ActionWindow actionWindow ) {
    //         if (actionWindow.ActionTaken) {
    //             PopStateMachine<ActionWindow>();
    //             FireTrigger(EventTrigger.OnActionFinished, GetActivePlayer());
    //         }
    //     }
    // }
    TimginEngine.prototype.GetMatchState = function () {
        return enums_1.GameStatus.ACTIVE;
    };
    TimginEngine.prototype.CheckPoint = function () {
    };
    TimginEngine.prototype.FireTrigger = function (trigger) {
    };
    TimginEngine.prototype.FireCardTrigger = function () {
    };
    return TimginEngine;
}());
exports.TimginEngine = TimginEngine;
var RulesStateMachine = /** @class */ (function () {
    function RulesStateMachine() {
    }
    return RulesStateMachine;
}());
exports.RulesStateMachine = RulesStateMachine;
