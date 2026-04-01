import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, WildcardRelativePlayer } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import { modifyCost } from '../../../ongoingEffects/ModifyCost';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GantuExperiencedEnforcer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '199_ARI',
            internalName: 'gantu_experienced enforcer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // CLOSE ALL CHANNELS - When you play this character, characters can't exert to sing songs until the start of your next turn.
        registrar.addWhenPlayedAbility({
            title: '[CLOSE ALL CHANNELS] When you play this character, characters can\'t exert to sing songs until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.playerLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.game.getPlayers(),
                effect: AbilityHelper.ongoingEffects.playerCannot({ cannot: AbilityRestriction.Sing })
            }))
        });

        // DON'T GET ANY IDEAS - Each player pays 2 more to play actions or items.
        registrar.addConstantAbility({
            title: '[DON\'T GET ANY IDEAS] Each player pays 2 more to play actions or items.',
            targetController: WildcardRelativePlayer.Any,
            ongoingEffect: modifyCost({
                costAdjustType: CostAdjustType.Increase,
                amount: 2,
                match: (card) => card.isAction() || card.isItem()
            })
        });
    }
}
