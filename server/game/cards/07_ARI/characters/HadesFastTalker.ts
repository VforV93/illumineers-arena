import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FOR JUST A LITTLE PAIN When you play this character, you may deal 2 damage to another chosen character of yours to banish chosen character with cost 3 or less.
// flavor_text: ... You get a whole lotta gain.

export default class HadesFastTalker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '52_ARI',
            internalName: 'hades_fast talker',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[FOR JUST A LITTLE PAIN] When you play this character, you may deal 2 damage to another chosen character of yours to banish chosen character with cost 3 or less.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            },
            ifYouDo: (context) => ({
                title: 'Banish chosen character with cost 3 or less.',
                thenCondition: () => Helpers.asArray(context.target).length > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.hasCost() && card.cost <= 3,
                    immediateEffect: AbilityHelper.immediateEffects.defeat()
                }
            })
        });
    }
}
