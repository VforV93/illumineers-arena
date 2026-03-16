import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import { modifyCost } from '../../../ongoingEffects/ModifyCost';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 6 (You may pay 6 to play this on top of one of your characters named Yokai.) NEUROTRANSMITTER You may play items named Microbots for free. TECHNICAL GAIN Whenever this character quests, draw a card for each opposing character with 0 <STRENGTH>.

export default class YokaiScientificSupervillain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '160_AZS',
            internalName: 'yokai_scientific supervillain',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[NEUROTRANSMITTER] You may play items named Microbots for free.',
            targetController: RelativePlayer.Self,
            ongoingEffect: modifyCost({
                costAdjustType: CostAdjustType.Free,
                cardTypeFilter: CardType.Item,
                match: (card) => card.isItem() && card.title.toLowerCase() === 'microbots'
            })
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[TECHNICAL GAIN] Whenever this character quests, draw a card for each opposing character with 0 <STRENGTH>.',
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                target: context.player,
                amount: context.player.opponent.getPlayCharacters().filter((c) => c.getStrength() === 0).length
            }))
        });
    }
}
