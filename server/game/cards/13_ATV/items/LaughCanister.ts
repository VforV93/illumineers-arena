import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { RelativePlayer } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Copycat\ {E} — Put the top card of your deck into your inkwell facedown and exerted. Chosen opponent may put the top card of their deck into their inkwell facedown and exerted.

export default class LaughCanister extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '172_ATV',
            internalName: 'laugh canister',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Copycat] <EXERT> — Put the top card of your deck into your inkwell facedown and exerted. Chosen opponent may put the top card of their deck into their inkwell facedown and exerted.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.inkCard({ target: context.player.getTopCardOfDeck() }),
                AbilityHelper.immediateEffects.optional({
                    title: 'Put the top card of your deck into your inkwell facedown and exerted?',
                    playerChoosingOptional: RelativePlayer.Opponent,
                    innerSystem: AbilityHelper.immediateEffects.inkCard({ target: context.player.opponent.getTopCardOfDeck() }),
                }),
            ]),
        });
    }
}
