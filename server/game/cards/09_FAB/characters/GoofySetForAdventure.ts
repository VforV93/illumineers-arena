import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FAMILY VACATION Once during your turn, whenever this character moves to a location, you may move one of your other characters to that location for free. If you do, draw a card.
export default class GoofySetForAdventure extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '74_FAB',
            internalName: 'goofy_set for adventure',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FAMILY VACATION] Once during your turn, whenever this character moves to a location, you may move one of your other characters to that location for free. If you do, draw a card.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnCharacterMovesToLocation]: (event, context) =>
                    event.fromCharacter === context.source,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the chosen character to that location for free, then draw a card.',
                ifYouDoCondition: () => !!ifYouDoContext.target,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.moveToLocation({
                        ignoreMoveCost: true,
                        charactersToMove: [ifYouDoContext.target],
                        target: ifYouDoContext.source.parentLocation,
                    }),
                    AbilityHelper.immediateEffects.draw({ amount: 1 }),
                ]),
            }),
        });
    }
}
