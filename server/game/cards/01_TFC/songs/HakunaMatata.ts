import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 4 or more can to sing this song for free.) Remove up to 3 damage from each of your characters.
// flavor_text: What a wonderful phrase!

export default class HakunaMatata extends SongCard {
    protected override getImplementationId () {
        return {
            id: '27_TFC',
            internalName: 'hakuna matata',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Remove up to 3 damage from each of your characters.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                amountToDistribute: 3 * context.player.getPlayCharacters().length,
                maxPerTarget: 3,
                canDistributeLess: true,
                canChooseNoTargets: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                isRemoving: true,
            })),
        });
    }
}
