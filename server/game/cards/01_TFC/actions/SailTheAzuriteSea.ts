import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';


export default class SailTheAzuriteSea extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '163_AZS',
            internalName: 'sail the azurite sea',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'This turn, you may put an additional card from your hand into your inkwell facedown.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.draw(),
                AbilityHelper.immediateEffects.increaseNumInkableCards((context) => ({ amount: 1, target: context.player }))
            ])
        });
    }
}