import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, ZoneName } from '../../../core/Constants';

export default class JumbaJookibaProlificInventor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '19_WSP',
            internalName: 'jumba jookiba_prolific inventor'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[WELCOMING CROWD] For each character you have in play, you pay 1 <INK_COST> less to play this character.',
            amount: (_card, player) => player.getPlayCharacters().length,
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[I AM HELPING] Whenever this character quests, you may remove all damage from chosen character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({ amount: context.target.damage, isRemoving: true }))
            }
        });
    }
}
