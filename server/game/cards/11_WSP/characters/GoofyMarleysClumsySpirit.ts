import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GoofyMarleysClumsySpirit extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '120_WSP',
            internalName: 'goofy_marley\'s clumsy spirit'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[PREPARE YOURSELF] When you play this character, you may ready chosen character. If you do, they can\'t quest for the rest of this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.ready()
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
                            cannot: AbilityRestriction.Quest
                        })
                    }))
                };
            }
        });
    }
}
