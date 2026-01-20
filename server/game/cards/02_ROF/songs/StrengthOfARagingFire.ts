import AbilityHelper from '../../../AbilityHelper';
import type { AbilityContext } from '../../../core/ability/AbilityContext';
import { SongCard } from '../../../core/card/SongCard';
import { CardType } from '../../../core/Constants';


import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class StrengthOfARagingFire extends SongCard {
    protected override getImplementationId () {
        return {
            id: '201_ROF',
            internalName: 'strength of a raging fire',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Deal damage to chosen character equal to the number of characters you have in play.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage((context: AbilityContext<SongCard>) => ({ amount: context.player.getPlayCharacters().length }))
            }
        });
    }
}