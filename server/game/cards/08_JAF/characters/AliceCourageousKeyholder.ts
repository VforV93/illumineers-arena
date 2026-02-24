import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS WAY OUT When you play this character, you may ready chosen damaged character of yours. They can't quest for the rest of this turn.
export default class AliceCourageousKeyholder extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '127_JAF',
            internalName: 'alice_courageous keyholder',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THIS WAY OUT] When you play this character, you may ready chosen damaged character of yours. They can\'t quest for the rest of this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.ready(),
            },
            ifYouDo: (ifYouDoContext) => {
                const readiedEvents = (ifYouDoContext.events ?? []).filter(
                    (e) => e.name === EventName.OnCardReadied && e.isResolvedOrReplacementResolved
                );
                const actuallyReadiedCards = readiedEvents.map((e) => e.card).filter(Boolean);
                return {
                    title: 'They can\'t quest for the rest of this turn.',
                    thenCondition: () => actuallyReadiedCards.length > 0,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        target: actuallyReadiedCards,
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.Quest,
                        }),
                    })),
                };
            },
        });
    }
}
