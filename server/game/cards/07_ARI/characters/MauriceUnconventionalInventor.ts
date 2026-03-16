import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HOW ON EARTH DID THAT HAPPEN? When you play this character, you may banish chosen item of yours to draw a card. If the banished item is named Maurice's Machine, you may also banish chosen character with 2 or less.

export default class MauriceUnconventionalInventor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '138_ARI',
            internalName: 'maurice_unconventional inventor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HOW ON EARTH DID THAT HAPPEN?] When you play this character, you may banish chosen item of yours to draw a card. If the banished item is named Maurice\'s Machine, you may also banish chosen character with cost 2 or less.',
            optional: true,
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            },
            ifYouDo: (context) => ({
                title: 'Draw a card, then possibly banish a character with cost 2 or less.',
                thenCondition: () => Helpers.asArray(context.target).length > 0,
                immediateEffect: AbilityHelper.immediateEffects.sequential((ctx) => {
                    const sacrificed = Helpers.asArray(context.target)[0];
                    return [
                        AbilityHelper.immediateEffects.draw({ amount: 1 }),
                        AbilityHelper.immediateEffects.conditional(() => ({
                            condition: () => sacrificed?.title.toLowerCase() === 'maurice\'s machine',
                            onTrue: AbilityHelper.immediateEffects.selectCard({
                                canChooseNoCards: true,
                                cardTypeFilter: CardType.Character,
                                controller: WildcardRelativePlayer.Any,
                                zoneFilter: ZoneName.Character,
                                cardCondition: (card) => card.isCharacter() && card.hasCost() && card.cost <= 2,
                                immediateEffect: AbilityHelper.immediateEffects.defeat()
                            }),
                            onFalse: AbilityHelper.immediateEffects.noAction()
                        }))
                    ];
                })
            })
        });
    }
}
