import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GameStateChangeRequired, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: GO AHEAD AND SIGN — Put any card from your hand into your inkwell facedown.
// flavor_text: If you want to cross the bridge, my sweet, you've got to pay the toll. —Ursula

export default class FishboneQuill extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '168_TFC',
            internalName: 'fishbone quill',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[GO AHEAD AND SIGN] <EXERT> — Put any card from your hand into your inkwell facedown.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Hand,
                mustChangeGameState: GameStateChangeRequired.MustFullyResolve,
                immediateEffect: AbilityHelper.immediateEffects.inkCard(),
            }),
        });
    }
}
