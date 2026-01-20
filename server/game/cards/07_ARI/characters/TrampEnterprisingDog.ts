import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TrampEnterprisingDog extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '110_ARI',
            internalName: 'tramp_enterprising dog'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[HEY, PIDGE] If you have a character named Lady in play, you pay 1 <LORE> less to play this character.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Lady', CardType.Character),
            amount: 1
        });

        registrar.addWhenPlayedAbility({
            title: '[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect(
                    (context) => ({
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: context.player.getPlayCharacters().length - 1,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0
                        })
                    }))
            }
        });
    }
}
