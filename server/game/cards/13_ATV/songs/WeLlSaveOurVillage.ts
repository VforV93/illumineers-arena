import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { KeywordName } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can {E} to sing this song for free.) Your characters and locations gain <Resist> +1 until the start of your next turn. (Damage dealt to them is reduced by 1.)

export default class WeLlSaveOurVillage extends SongCard {
    protected override getImplementationId () {
        return {
            id: '199_ATV',
            internalName: 'we\'ll save our village',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Your characters and locations gain Resist +1 until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: [
                    ...context.player.getPlayCharacters(),
                    ...context.player.getPlayLocations(),
                ],
                targetPlayer: context.player,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
            })),
        });
    }
}
