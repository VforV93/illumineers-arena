import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BREAK APART When you play this character, you may banish one of your items to give chosen character +2 this turn.
export default class GastonArrogantShowoff extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '129_JAF',
            internalName: 'gaston_arrogant showoff',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BREAK APART] When you play this character, you may banish one of your items to give chosen character +2 <STRENGTH> this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
            ifYouDo: {
                title: 'Give chosen character +2 <STRENGTH> this turn.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: RelativePlayer.Self,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: 2,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    }),
                },
            },
        });
    }
}
