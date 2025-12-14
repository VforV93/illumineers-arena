import type { AbilityContext } from '../core/ability/AbilityContext';
import type { CardTypeFilter } from '../core/Constants';
import { AbilityRestriction, CardType, EventName } from '../core/Constants';
import { GameEvent } from '../core/event/GameEvent';
import { CardTargetSystem } from '../core/gameSystem/CardTargetSystem';
import { type IPutIntoPlayProperties } from './PutIntoPlaySystem';
import * as Contract from '../core/utils/Contract';
import type { Card } from '../core/card/Card';
import type { CharacterCard } from '../core/card/CharacterCard';
import type { ICharacterCard } from '../core/card/propertyMixins/CharacterProperties';
import type { MsgArg } from '../core/chat/GameChat';

export default interface IPutIntoPlayShiftProperties extends IPutIntoPlayProperties {
    shiftingCharacter?: ICharacterCard;
}

export class PutIntoPlayShiftSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IPutIntoPlayShiftProperties> {
    public override readonly name = 'putIntoPlayShift';
    public override readonly eventName = EventName.OnUnitEntersPlay;  // TODO: create here a shift one?
    protected override readonly targetTypeFilter: CardTypeFilter[] = [CardType.Character];  //   this is used in CardTargetSystem.isTargetTypeValid

    public override eventHandler(event): void {
        const shiftingCharacterCard = (event.shiftingCharacterCard as CharacterCard);  // E.g. Aladdin Heroic Outlaw
        const shiftedCharacterCard = (event.shiftedCharacterCard as CharacterCard);  // E.g. Aladdin Street Rat

        Contract.assertTrue(
            (shiftingCharacterCard.isCharacter() && shiftingCharacterCard.canShift(shiftedCharacterCard, event.context)),
        );

        Contract.assertTrue(shiftedCharacterCard.isCharacter());
        event.originalZone = shiftingCharacterCard.zoneName;  // i think can be removed

        // attachTo manages all of the unattach and move zone logic
        shiftingCharacterCard.shiftTo(shiftedCharacterCard, event.entersExerted);
    }

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context);
        return ['shift {1} to {0}', [this.getTargetMessage(properties.target, context), properties.shiftingCharacter]];
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<IPutIntoPlayShiftProperties> = {}): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const contextCopy = context.copy({ source: properties.shiftingCharacter }); // card is Aladin_street rat

        const shiftingCharacter = properties.shiftingCharacter;

        Contract.assertNotNullLike(context);
        Contract.assertNotNullLike(context.player);
        Contract.assertNotNullLike(card);
        Contract.assertNotNullLike(shiftingCharacter);

        if (!card.isCharacter()) {
            return false;
        }
        if (!card.isInPlay()) {
            return false;
        }
        if (!shiftingCharacter.canShift(card, context)) {
            return false;
        }
        if (shiftingCharacter.hasRestriction(AbilityRestriction.EnterPlay, context)) {
            return false;
        }
        if (context.player.hasRestriction(AbilityRestriction.PutIntoPlay, contextCopy)) {
            return false;
        }

        return super.canAffectInternal(card, context);
    }

    public override checkEventCondition(event, additionalProperties: Partial<IPutIntoPlayShiftProperties>): boolean {
        return this.canAffect(event.shiftedCharacterCard, event.context, additionalProperties);
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<IPutIntoPlayShiftProperties>): void {
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const shiftingCharacter = properties.shiftingCharacter;

        event.shiftedCharacterCard = card;  // e.g. Aladdin Street Rat
        event.shiftingCharacterCard = shiftingCharacter; // e.g. Aladdin Heroic Outlaw
        event.entersExerted = properties.entersExerted;
    }

    protected override updateEvent(event, card: Card, context: TContext, additionalProperties: Partial<IPutIntoPlayShiftProperties>): void {
        super.updateEvent(event, card, context, additionalProperties);

        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const shiftingCharacterCard = properties.shiftingCharacter;

        event.setContingentEventsGenerator(() => {  // Not sure this is needed.
            const contingentEvents = [];

            if (shiftingCharacterCard.isCharacter() && shiftingCharacterCard.isShifted()) {
                contingentEvents.push(new GameEvent(
                    EventName.OnUpgradeUnattached,
                    context,
                    {
                        card,
                        shiftingCharacterCard: shiftingCharacterCard,
                        shiftedCharacterCard: shiftingCharacterCard.parentCard,
                    }
                ));
            } else if (shiftingCharacterCard.isUnit() && shiftingCharacterCard.isInPlay()) {
                // if we're attaching a unit, remove any upgrades / rescue any captured units
                contingentEvents.push(...this.buildUnitCleanupContingentEvents(shiftingCharacterCard, context, event));
            }

            return contingentEvents;
        });
    }
}
