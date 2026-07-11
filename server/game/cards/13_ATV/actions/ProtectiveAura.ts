import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Your Floodborn characters gain <Evasive> until the start of your next turn. (Only characters with Evasive can challenge them.)
// flavor_text: The glow of the vine-created replicas was beautiful . . . but unsettling.

export default class ProtectiveAura extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '68_ATV',
            internalName: 'protective aura',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your Floodborn characters gain Evasive until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.getPlayCharacters({ condition: (card) => card.hasSomeSubtype(Subtype.Floodborn) }),
                targetPlayer: context.player,
                effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
            })),
        });
    }
}
