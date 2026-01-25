import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class AkoodEtEmuti extends SongCard {
    protected override getImplementationId () {
        return {
            id: '29_WSP',
            internalName: 'akood et emuti',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'You pay 2 <INK_COST> less for the next character you play this turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                    ongoingEffectDescription: 'discount the next character played by',
                    ongoingEffectTargetDescription: 'them',
                    effect: AbilityHelper.ongoingEffects.decreaseCost({
                        cardTypeFilter: CardType.Character,
                        limit: AbilityLimit.perRound(1),
                        amount: 2
                    })
                }),
                AbilityHelper.immediateEffects.draw()
            ])
        });
    }
}