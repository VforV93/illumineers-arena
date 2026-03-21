import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: All opposing characters get -2 until the start of your next turn.
export default class LostInTheWoods extends SongCard {
    protected override getImplementationId() {
        return {
            id: '29_URS',
            internalName: 'lost in the woods',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'All opposing characters get -2 <STRENGTH> until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.opponent.getPlayCharacters({ arena: ZoneName.Character }),
                targetPlayer: context.player,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: -2,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
