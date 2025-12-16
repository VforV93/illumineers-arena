import type { AbilityContext } from '../ability/AbilityContext';
import { CardType, EventName, ZoneName } from '../Constants';
import { BaseStepWithPipeline } from '../gameSteps/BaseStepWithPipeline';
import { SimpleStep } from '../gameSteps/SimpleStep';
import { TriggerHandlingMode } from '../event/EventWindow';
import type { ICharacterCard } from '../card/propertyMixins/CharacterProperties';
import type { SimpleZone } from '../zone/SimpleZone';
import { InitializeCardStateOption } from '../card/Card';

export class ShiftFlow extends BaseStepWithPipeline {
    public constructor(
        private context: AbilityContext,
        private shiftingCharacter: ICharacterCard,
        private shiftedCharacter: ICharacterCard,
        private entersExerted: boolean,
    ) {
        super(context.game);

        const shiftedCharacterIndex = (shiftedCharacter.zone as SimpleZone).getCardIndex(shiftedCharacter);

        // Must not be the same as `InitiateAttack`
        this.pipeline.initialise([
            // new SimpleStep(this.game, () => this.setCurrentShift(), 'setCurrentShift'),
            new SimpleStep(this.game, () => this.putShiftingCharacterIntoPlay(shiftedCharacterIndex), 'putShiftingCharacterIntoPlay'),
            // new SimpleStep(this.game, () => this.declareShift(), 'declareShift'),
            // new SimpleStep(this.game, () => this.openEnterPlayWindow(entersExerted), 'openEnterPlayWindow'),
            new SimpleStep(this.game, () => this.completePhysicalShift(entersExerted), 'completePhysicalShiftWindow'),
            // new SimpleStep(this.game, () => this.completeShift(), 'completeShift'),
            // new SimpleStep(this.game, () => this.cleanUpShift(), 'cleanUpShift'),
            new SimpleStep(this.game, () => this.game.resolveGameState(true), 'resolveGameState')
        ]);
    }

    /*
    private setCurrentShift() {
        // Set current shift for tracking purposes
        this.game.currentShift = {
            shiftingCharacter: this.shiftingCharacter,
            shiftedCharacter: this.shiftedCharacter
        };
        this.game.resolveGameState(true);
    }
    */

    private putShiftingCharacterIntoPlay(shiftedCharacterIndex: number) {
        // Move the shifting character from hand to play
        this.shiftingCharacter.moveTo(ZoneName.Character, InitializeCardStateOption.Initialize, shiftedCharacterIndex);

        // Set exertion state
        if (this.shiftingCharacter.exerted) {
            this.shiftingCharacter.exert();
        } else {
            this.shiftingCharacter.ready();
        }

        // Make it fresh ink
        if (this.shiftingCharacter.type === CardType.Character) {
            this.shiftingCharacter.makeFreshInk();
        }

        // Trigger OnUnitEntersPlay event for the shifting character
        this.game.createEventAndOpenWindow(EventName.OnUnitEntersPlay, this.context, {
            card: this.shiftingCharacter,
            entersExerted: this.shiftingCharacter.exerted,
        }, TriggerHandlingMode.ResolvesTriggers);
    }

    /*
    private declareShift() {
        this.game.createEventAndOpenWindow(EventName.OnShiftDeclared, this.context, {
            shiftingCharacter: this.shiftingCharacter,
            shiftedCharacter: this.shiftedCharacter
        }, TriggerHandlingMode.ResolvesTriggers);
    }
    */
    /*
    private openEnterPlayWindow(entersExerted: boolean): void {
        // This will trigger the OnUnitEntersPlay events for both characters
        // The shifting character enters play and the shifted character's ongoing effects are available
        this.game.createEventAndOpenWindow(
            MetaEventName.ShiftSteps,
            // EventName.OnUnitEntersPlay,
            this.context,
            {
                card: this.shiftingCharacter,
                entersExerted: this.shiftingCharacter.exerted,
                shiftingCharacterCard: this.shiftingCharacter,
                shiftedCharacterCard: this.shiftedCharacter
            },
            TriggerHandlingMode.ResolvesTriggers,
            () => this.completePhysicalShift(entersExerted)
        );
    }
    */

    private completePhysicalShift(entersExerted: boolean): void {
        if (!this.shiftingCharacter.isInPlay()) {
            this.context.game.addMessage('The shift does not resolve because the shifting card is no longer valid');
            return;
        }

        if (!this.shiftedCharacter.isInPlay()) {
            this.context.game.addMessage('The shift does not resolve because the shifted card is no longer valid');
            return;
        }

        // Now complete the physical shift
        this.shiftingCharacter.shiftTo(this.shiftedCharacter, entersExerted);
    }

    /*
    private completeShift() {
        this.game.createEventAndOpenWindow(EventName.OnShiftCompleted, this.context, {
            shiftingCharacter: this.shiftingCharacter,
            shiftedCharacter: this.shiftedCharacter,
        }, TriggerHandlingMode.ResolvesTriggers);
    }
    */
    /*
    private cleanUpShift() {
        this.game.currentShift = null;
    }
    */
}
