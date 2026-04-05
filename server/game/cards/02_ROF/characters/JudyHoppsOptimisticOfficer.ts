import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, TargetMode, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DON'T CALL ME CUTE When you play this character, you may banish chosen item. Its player draws a card.
export default class JudyHoppsOptimisticOfficer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '152_ROF',
            internalName: 'judy hopps_optimistic officer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DON\'T CALL ME CUTE] When you play this character, you may banish chosen item. Its player draws a card.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Item,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
            ifYouDo: (context) => ({
                title: 'Its player draws a card.',
                ifYouDoCondition: () => Helpers.asArray(context.target).length > 0,
                immediateEffect: AbilityHelper.immediateEffects.draw(() => {
                    const banishedItem = Helpers.asArray(context.target)[0];
                    return {
                        target: banishedItem?.owner,
                        amount: 1,
                    };
                }),
            }),
        });
    }
}
